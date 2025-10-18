# 🚀 Quick Start Guide

## Get Your App Running in 3 Minutes!

### 1. Install Dependencies (if needed)

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

### 3. Open in Browser

Navigate to: **http://localhost:3000**

---

## 🎯 First Time Setup

### Step 1: Get Gemini API Key

1. Open the app
2. Click **"Get Key"** button (or visit [ai.google.dev](https://ai.google.dev))
3. Sign in with your Google account
4. Click "Get API Key" or "Create API Key"
5. Copy your API key (starts with `AIzaSy...`)

### Step 2: Enter API Key

1. Paste your key in the API Key input field at the top
2. You'll see a green checkmark when it's saved ✓
3. The key is saved in your browser for next time

### Step 3: Start Using

1. **Upload images** - Drag & drop or click to browse
2. **Choose platform** - Select your stock photo platform
3. **Adjust settings** - Set title length and keyword count
4. **Click Generate** - Watch the AI work its magic!
5. **Download CSV** - Export your results

---

## 💡 Pro Tips

### Getting the Best Results

- ✅ Use high-quality, clear images
- ✅ Upload similar images together
- ✅ Adjust title length based on platform requirements
- ✅ Review generated metadata before uploading to platform

### API Key Best Practices

- 🔒 Keep your API key private
- 💾 It's stored locally in your browser
- 🔄 Different browsers need separate keys
- ⚠️ Monitor your usage on ai.google.dev

### Batch Processing

- 📦 Up to 40 images at once
- ⚡ 10 images per minute (Gemini rate limit)
- ⏱️ Automatic batching with delays
- 📊 Real-time progress tracking

---

## 🎨 Features at a Glance

| Feature                | Description                         |
| ---------------------- | ----------------------------------- |
| **API Key Manager**    | Secure local storage with show/hide |
| **Drag & Drop Upload** | Easy image uploading                |
| **Platform Selector**  | 8 major stock photo platforms       |
| **Custom Settings**    | Title length & keyword count        |
| **Real-time Progress** | See processing status live          |
| **Batch Processing**   | Handle 40 images automatically      |
| **CSV Export**         | Download ready-to-upload file       |
| **Dark Mode**          | Easy on the eyes                    |
| **Mobile Friendly**    | Works on all devices                |
| **Secure & Private**   | No server storage                   |

---

## 🔧 Troubleshooting

### Common Issues

**"Please enter your Gemini API key"**

- Solution: Paste your API key in the top field

**"Invalid API key"**

- Check: Make sure you copied the full key
- Check: Key should start with "AIzaSy..."
- Try: Get a new key from ai.google.dev

**"Rate limit exceeded"**

- Wait: 60 seconds between batches
- Note: Gemini allows 10 requests per minute

**Images not processing**

- Check: Internet connection
- Check: Images are valid formats (JPG, PNG, WebP)
- Check: File sizes aren't too large

**Can't see my API key**

- Click: The eye icon to toggle visibility
- Check: Key is saved in localStorage (Browser storage)

---

## 🚀 Production Deployment

### Environment Variables (Optional)

Create `.env.local` file:

```env
# Optional fallback if user doesn't provide key
GOOGLE_API_KEY=your_api_key_here
```

### Build for Production

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

### Deploy to Vercel (Recommended)

```bash
vercel deploy
```

Or connect your GitHub repo to Vercel for automatic deployments!

---

## 📱 Browser Compatibility

| Browser       | Status          |
| ------------- | --------------- |
| Chrome        | ✅ Full support |
| Firefox       | ✅ Full support |
| Safari        | ✅ Full support |
| Edge          | ✅ Full support |
| Mobile Safari | ✅ Full support |
| Mobile Chrome | ✅ Full support |

---

## 🎯 What's Next?

### Recommended Workflow

1. ✅ Upload 5-10 images first (test run)
2. ✅ Review generated metadata quality
3. ✅ Adjust settings if needed
4. ✅ Process your full batch
5. ✅ Download CSV and review before upload

### Best Practices

- 📸 Group similar images together
- 📝 Review titles for accuracy
- 🏷️ Check keywords are relevant
- 💾 Save CSV backups
- 🔄 Process in batches of 40 or less

---

## 📞 Need Help?

### Resources

- **Get API Key**: [ai.google.dev](https://ai.google.dev)
- **Gemini Docs**: [ai.google.dev/docs](https://ai.google.dev/docs)
- **Rate Limits**: Check Gemini API documentation

### Tips

- 💡 Start small (5-10 images) to test
- 💡 Use consistent image quality
- 💡 Review settings per platform
- 💡 Save your CSV exports
- 💡 Monitor your API usage

---

## 🎊 You're All Set!

Your **production-ready AI Metadata Generator** is ready to use!

### Quick Checklist

- ✅ App running
- ✅ API key entered
- ✅ Images uploaded
- ✅ Platform selected
- ✅ Generate clicked
- ✅ CSV downloaded

**Happy generating!** 🚀✨

---

## 📊 Stats

- **Processing Speed**: ~6 seconds per image
- **Batch Size**: 10 images per minute
- **Max Images**: 40 per session
- **Platforms**: 8 stock photo sites
- **File Types**: JPG, PNG, WebP, etc.
- **Title Range**: 1-20 words
- **Keywords**: 1-50 per image

---

## 🌟 Features You'll Love

1. **Beautiful Modern UI** - Professional design
2. **Instant Feedback** - Know exactly what's happening
3. **Smart Validation** - Helpful error messages
4. **Secure Storage** - API key safe in browser
5. **One-Click Export** - Download ready CSV
6. **Copy Function** - Quick copy individual results
7. **Progress Tracking** - See real-time status
8. **Empty States** - Helpful guidance when idle
9. **Responsive Design** - Perfect on any device
10. **Dark Mode** - Easy on the eyes

**Enjoy!** 🎉
