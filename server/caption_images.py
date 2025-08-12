# server/caption_images.py

import os
import json
from PIL import Image
from transformers import BlipProcessor, BlipForConditionalGeneration

IMAGE_DIR = os.path.join(os.path.dirname(__file__), "utils/downloaded_files/images")
OUTPUT_FILE = os.path.join(os.path.dirname(__file__), "utils/downloaded_files/image_captions.json")

# Load BLIP model and processor
processor = BlipProcessor.from_pretrained("Salesforce/blip-image-captioning-base", use_fast=True)
model = BlipForConditionalGeneration.from_pretrained("Salesforce/blip-image-captioning-base")

def caption_image(image_path):
    img = Image.open(image_path).convert('RGB')
    inputs = processor(img, return_tensors="pt")
    outputs = model.generate(**inputs)
    caption = processor.decode(outputs[0], skip_special_tokens=True)
    return caption

def caption_all_images():
    captions = {}
    for filename in os.listdir(IMAGE_DIR):
        if filename.lower().endswith((".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp")):
            full_path = os.path.join(IMAGE_DIR, filename)
            try:
                print(f"📷 Captioning {filename}")
                caption = caption_image(full_path)
                captions[filename] = caption
            except Exception as e:
                print(f"❌ Error captioning {filename}: {e}")
    
    with open(OUTPUT_FILE, "w") as f:
        json.dump(captions, f, indent=2)
        print(f"✅ Captions saved to {OUTPUT_FILE}")

if __name__ == "__main__":
    caption_all_images()
