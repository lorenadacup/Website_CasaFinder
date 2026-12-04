# Facebook/Social Media Preview Image Fix

## Problem
Ang link ng CasaFinder sa Facebook Messenger at Desktop Facebook ay walang preview image, pero sa Facebook Lite may lumalabas.

## Root Cause
1. Yung current logo (372x372px) ay too small for Facebook's recommended OG image size
2. Facebook caches OG images for a long time
3. Walang proper OG image dimensions specified

## Solution

### Step 1: Generate OG Image (1200x630px)

**Option A: Use the Generator (Recommended)**
1. Open `public/og-image-generator.html` sa browser
2. Click "Download OG Image" button
3. Save as `casafinder-og.png` sa `/public` folder

**Option B: Create Custom Image**
- Size: 1200 x 630 pixels
- Format: PNG or JPG
- Include: Logo, Title "CasaFinder", Subtitle "Gumaca, Quezon"
- Save as `public/casafinder-og.png`

**Option C: Use Canva or Figma**
- Template size: 1200 x 630 px
- Design with CasaFinder branding
- Export as PNG
- Save as `public/casafinder-og.png`

### Step 2: Deploy to Vercel
```bash
git add .
git commit -m "Add Facebook OG preview image (1200x630)"
git push origin main
```

### Step 3: Clear Facebook Cache

Pagkatapos mag-deploy sa Vercel:

1. Go to: https://developers.facebook.com/tools/debug/
2. Paste URL: `https://website-casa-finder.vercel.app`
3. Click **"Debug"** or **"Scrape Again"**
4. Verify na nakikita na yung bagong image at description
5. Kung hindi pa, click **"Scrape Again"** ulit

### Step 4: Test

Share the link sa:
- ✅ Facebook Messenger
- ✅ Facebook Desktop
- ✅ Facebook Mobile
- ✅ Facebook Lite

Should now show:
- **Image**: CasaFinder banner with logo
- **Title**: CasaFinder Gumaca — Boarding House & Apartment Finder
- **Description**: Find boarding houses and apartments in Gumaca, Quezon...

## Technical Details

### Updated OG Meta Tags:
```html
<meta property="og:image" content="https://website-casa-finder.vercel.app/casafinder-og.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:type" content="image/png" />
```

### Facebook OG Image Requirements:
- **Minimum**: 600x315 pixels
- **Recommended**: 1200x630 pixels (best quality)
- **Aspect Ratio**: 1.91:1
- **Max File Size**: 8 MB
- **Format**: JPG or PNG

## Troubleshooting

### Preview still not showing?
1. Clear Facebook cache using Debug Tool
2. Wait 5-10 minutes (Facebook cache update)
3. Try sharing in Incognito/Private mode
4. Check if `casafinder-og.png` exists in `/public` folder
5. Verify image URL is accessible: https://website-casa-finder.vercel.app/casafinder-og.png

### Image too small or blurry?
- Make sure image is exactly 1200x630px
- Use PNG for better quality
- Check file size is under 8 MB

### Wrong image showing?
- Facebook may still have old cache
- Scrape again multiple times in Debug Tool
- Wait up to 24 hours for full cache clear

## References
- Facebook Sharing Debugger: https://developers.facebook.com/tools/debug/
- OG Image Specs: https://developers.facebook.com/docs/sharing/webmasters/images/
