from PIL import Image
from transformers import BlipProcessor, BlipForConditionalGeneration
import sys

# Load model once globally for efficiency
processor = BlipProcessor.from_pretrained("Salesforce/blip-image-captioning-base",use_fast=True)
model = BlipForConditionalGeneration.from_pretrained("Salesforce/blip-image-captioning-base")

def caption_image(image_path):
    img = Image.open(image_path).convert('RGB')
    inputs = processor(img, return_tensors="pt")
    outputs = model.generate(**inputs)
    caption = processor.decode(outputs[0], skip_special_tokens=True)
    return caption

if __name__ == "__main__":
    # if len(sys.argv) < 2:
    #     print("Usage: python blip_caption.py <image_path>")
    #     sys.exit(1)
    image_path = 'sample.png'
    print(caption_image(image_path))
