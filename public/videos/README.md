# QuantAI Lab Video Setup

## Adding the Hero Video

To add your AI robot trading video generated from Runway:

1. **Export your video** from Runway in MP4 format
2. **Name the file** `hero-video.mp4`
3. **Place the video** in the `public/videos/` directory
4. **Update the video component** in `components/home-page.tsx`

## Video Specifications

- **Format**: MP4
- **Resolution**: 1920x1080 (16:9 aspect ratio recommended)
- **Duration**: 30-60 seconds for optimal loading
- **Size**: Under 50MB for web performance

## Code Update Required

After adding the video file, update line 94 in `components/home-page.tsx`:

Replace the placeholder content with:

```tsx
<video 
  className="w-full h-full object-cover rounded-xl"
  autoPlay
  muted
  loop
  playsInline
>
  <source src="/videos/hero-video.mp4" type="video/mp4" />
  Your browser does not support the video tag.
</video>
```

## Video Content Suggestion

The video should show:
- An AI robot in a modern laboratory setting
- The robot analyzing trading data on multiple screens
- Human-robot collaboration in strategy development
- Coding/algorithmic trading visualization
- Success metrics and profit generation
- Professional, futuristic aesthetic matching the QuantAI Lab brand

This will create an engaging hero section that demonstrates your platform's AI capabilities.