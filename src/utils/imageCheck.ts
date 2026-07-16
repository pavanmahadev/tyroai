/**
 * Checks if an image is predominantly grayscale, which is characteristic of ultrasound images.
 * @param dataUrl The data URL of the image
 * @returns A promise that resolves to true if the image is likely an ultrasound, false otherwise.
 */
export const isUltrasoundImage = async (dataUrl: string): Promise<boolean> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      
      // Downscale for performance
      canvas.width = 100;
      canvas.height = 100;
      ctx?.drawImage(img, 0, 0, 100, 100);
      
      const imgData = ctx?.getImageData(0, 0, 100, 100).data;
      if (!imgData) {
        resolve(true); // fallback if canvas fails
        return;
      }
      
      let colorPixels = 0;
      const totalPixels = imgData.length / 4;
      
      for (let i = 0; i < imgData.length; i += 4) {
        const r = imgData[i];
        const g = imgData[i + 1];
        const b = imgData[i + 2];
        
        // Calculate max difference between rgb values. 
        // Grayscale pixels have r ≈ g ≈ b.
        const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
        
        // Threshold for considering a pixel "colorful"
        if (maxDiff > 25) {
          colorPixels++;
        }
      }
      
      // If more than 15% of pixels have significant color, it's likely not an ultrasound
      const colorRatio = colorPixels / totalPixels;
      resolve(colorRatio < 0.15);
    };
    img.onerror = () => {
      resolve(false);
    };
    img.src = dataUrl;
  });
};
