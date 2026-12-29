"use client";

type ProgressHandler = (value:number)=>void;

let ffmpegPromise: Promise<any> | null = null;

async function getFFmpeg(){
  if(!ffmpegPromise){
    ffmpegPromise=(async()=>{
      const [{FFmpeg},{toBlobURL}]=await Promise.all([
        import("@ffmpeg/ffmpeg"),
        import("@ffmpeg/util"),
      ]);
      const ffmpeg=new FFmpeg();
      const base="https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd";
      await ffmpeg.load({
        coreURL: await toBlobURL(base+"/ffmpeg-core.js","text/javascript"),
        wasmURL: await toBlobURL(base+"/ffmpeg-core.wasm","application/wasm"),
      });
      return ffmpeg;
    })().catch(error=>{ffmpegPromise=null;throw error;});
  }
  return ffmpegPromise;
}

export async function convertMovToMp4(file:File,onProgress:ProgressHandler):Promise<File>{
  const ffmpeg=await getFFmpeg();
  const inputName="input-"+Date.now()+".mov";
  const outputName="converted-"+Date.now()+".mp4";
  const handleProgress=({progress}:{progress:number})=>onProgress(Math.max(0,Math.min(100,Math.round(progress*100))));
  ffmpeg.on("progress",handleProgress);
  try{
    const {fetchFile}=await import("@ffmpeg/util");
    await ffmpeg.writeFile(inputName,await fetchFile(file));
    const result=await ffmpeg.exec([
      "-i",inputName,
      "-map","0:v:0",
      "-map","0:a?",
      "-c:v","libx264",
      "-preset","ultrafast",
      "-crf","23",
      "-pix_fmt","yuv420p",
      "-c:a","aac",
      "-b:a","128k",
      "-movflags","+faststart",
      outputName,
    ]);
    if(result!==0)throw new Error("O conversor não conseguiu processar este MOV. Tente outro vídeo.");
    const data=await ffmpeg.readFile(outputName);
    if(!(data instanceof Uint8Array)||data.byteLength===0)throw new Error("A conversão não gerou um MP4 válido.");
    if(data.byteLength>50*1024*1024)throw new Error("O MP4 convertido ultrapassou o limite de 50 MB. Escolha um vídeo mais curto.");
    return new File([data],file.name.replace(/\.mov$/i,"")+".mp4",{type:"video/mp4"});
  }finally{
    await Promise.all([ffmpeg.deleteFile(inputName).catch(()=>{}),ffmpeg.deleteFile(outputName).catch(()=>{})]);
  }
}
