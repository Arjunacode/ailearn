export type CompletionModel = {
  model_name: string;
  type: string;
  reported_type: string;
  description: string;
  cover_img_url: string;
  tags: string[];
};

export type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

const _imgModels = [
  // SDXL Models (Latest and most powerful)
  "stabilityai/stable-diffusion-xl-base-1.0",
  "stabilityai/sdxl-turbo",
  "segmind/SSD-1B",
  
  // Playground AI (High quality)
  "playgroundai/playground-v2-1024px-aesthetic",
  
  // DreamShaper (Popular for versatility)
  "Lykon/dreamshaper-xl-turbo",
  "Lykon/dreamshaper-8",
  
  // Realistic Vision (Photorealistic)
  "stablediffusionapi/realistic-vision",
  "stablediffusionapi/realistic-vision-v51",
  "stablediffusionapi/portrait-realistic-sdxl",
  
  // SDXL Variants
  "stablediffusionapi/sdxl-10-vae-fix",
  "stablediffusionapi/sdxl-basemodel-1",
  
  // Artistic and Creative Models
  "stablediffusionapi/epicrealism",
  "stablediffusionapi/realism-engine-sdxl",
  "stablediffusionapi/ae-sdxl-v1",
  "stablediffusionapi/anything-midjourney",
  
  // Classic Stable Diffusion Models
  "runwayml/stable-diffusion-v1-5",
  "stabilityai/stable-diffusion-2-1",
  "stabilityai/stable-diffusion-2-1-base",
  
  // Specialty Models
  "prompthero/openjourney",
  "CompVis/stable-diffusion-v1-4",
] as const;

export const imgModels = [..._imgModels] as string[];
export type ImgModels = (typeof _imgModels)[number];

export type ImgResult = {
  prompt: string;
  model: ImgModels;
  img: string | null;
  censored: boolean;
  regenerating: boolean;
};
