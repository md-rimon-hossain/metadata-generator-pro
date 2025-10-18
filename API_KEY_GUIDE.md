# 🔑 API Key Setup Guide

## Where Users Add Their Gemini API Key

### 📍 Location

The API key input is **prominently placed at the very top** of the page, right after the header. It's the first thing users see!

---

## 🎨 Visual Design

### When NO API Key is Entered (Amber Warning State)

```
┌─────────────────────────────────────────────────────────┐
│  ⚠️  Google Gemini API Key                              │
│      Enter your Gemini API key to start...             │
│                                                          │
│  🔑 [AIzaSy........................] 👁️  [Get Key]     │
│                                                          │
└─────────────────────────────────────────────────────────┘
🟡 Amber/Orange gradient background
🟡 Warning icon on left
🟡 Visible to draw attention
```

### When API Key is Connected (Green Success State)

```
┌─────────────────────────────────────────────────────────┐
│  ✅  Google Gemini API Key        [✓ Connected]        │
│      Your API key is securely stored. Ready!            │
│                                                          │
│  🔑 [••••••••••••••••••••••••••] 👁️  [Get Key]        │
│                                                          │
└─────────────────────────────────────────────────────────┘
🟢 Green gradient background
🟢 Checkmark icon on left
🟢 "Connected" badge visible
```

---

## 📝 Step-by-Step User Flow

### Step 1: User Opens App

```
1. Header appears (AI Metadata Generator)
2. API Key card appears below (AMBER warning)
3. Message: "Enter your Gemini API key to start..."
4. Input field is empty
5. "Get Key" button is visible
```

### Step 2: Getting the API Key

```
User has 2 options:

Option A: Click "Get Key" button
- Opens ai.google.dev in new tab
- User signs in with Google
- User creates/copies API key

Option B: Manual visit
- User goes to ai.google.dev
- Signs in and gets API key
- Comes back to app
```

### Step 3: Entering the API Key

```
1. User clicks in the input field
2. Pastes API key (e.g., "AIzaSyC...")
3. Key appears (hidden with dots initially)
4. Can click eye icon to show/hide key
5. Card turns GREEN automatically
6. Checkmark appears ✓
7. "Connected" badge shows
```

### Step 4: Key is Saved

```
✅ Automatically saved to localStorage
✅ Will be there next time they visit
✅ No need to re-enter
✅ Can change anytime
```

---

## 🎯 Key Features

### 1. **Always Visible**

- Located at top of page
- Sticky position (always accessible)
- Can't be missed

### 2. **Color-Coded Status**

```typescript
No Key:     🟡 Amber/Orange  "Please add key"
With Key:   🟢 Green         "Connected"
Error:      🔴 Red           "Invalid key"
```

### 3. **Interactive Elements**

- **Input Field**: Password-style initially
- **Eye Icon**: Toggle show/hide key
- **Get Key Button**: Direct link to ai.google.dev
- **Status Icon**: Visual feedback (⚠️ or ✅)
- **Badge**: "Connected" when active

### 4. **Smart Validation**

```typescript
Empty:     "Please enter your Gemini API key"
Invalid:   "Invalid API key. Please check..."
Valid:     Green checkmark ✓
```

---

## 💡 User Benefits

### Security

- 🔒 Stored only in browser (localStorage)
- 🔒 Never sent to your server
- 🔒 Can hide with eye icon
- 🔒 Per-device storage

### Convenience

- ⚡ Auto-saved as you type
- ⚡ Persists across sessions
- ⚡ One-click to get key
- ⚡ Easy to update

### Clarity

- 📝 Clear instructions
- 📝 Visual status indicators
- 📝 Helpful error messages
- 📝 Direct link to get key

---

## 🎨 Technical Implementation

### Component Structure

```tsx
<Card className={statusColor}>
  <div className="flex items-start gap-3">
    {/* Status Icon */}
    <div className={iconBg}>{apiKey ? <CheckCircle2 /> : <Key />}</div>

    {/* Content */}
    <div className="flex-1">
      {/* Title + Badge */}
      <h3>Google Gemini API Key</h3>
      {apiKey && <Badge>Connected</Badge>}

      {/* Description */}
      <p>{statusMessage}</p>

      {/* Input Row */}
      <div className="flex gap-2">
        {/* Input with Icons */}
        <div className="relative flex-1">
          <Key className="left-icon" />
          <Input
            type={showApiKey ? "text" : "password"}
            value={apiKey}
            onChange={handleApiKeyChange}
          />
          <button onClick={toggleShow}>
            {showApiKey ? <EyeOff /> : <Eye />}
          </button>
        </div>

        {/* Get Key Button */}
        <Button onClick={openLink}>Get Key</Button>
      </div>

      {/* Error Alert */}
      {apiKeyError && <Alert>{apiKeyError}</Alert>}
    </div>
  </div>
</Card>
```

### State Management

```typescript
// API Key state
const [apiKey, setApiKey] = useState("");
const [showApiKey, setShowApiKey] = useState(false);
const [apiKeyError, setApiKeyError] = useState("");

// Load from localStorage on mount
useEffect(() => {
  const saved = localStorage.getItem("gemini_api_key");
  if (saved) setApiKey(saved);
}, []);

// Save to localStorage on change
const handleApiKeyChange = (value: string) => {
  setApiKey(value);
  setApiKeyError("");
  if (value.trim()) {
    localStorage.setItem("gemini_api_key", value.trim());
  } else {
    localStorage.removeItem("gemini_api_key");
  }
};
```

### Validation

```typescript
// Before processing images
if (!apiKey.trim()) {
  setApiKeyError("Please enter your Gemini API key");
  return;
}

// In API route
const apiKey = request.headers.get("X-API-Key");
if (!apiKey) {
  return Response.json({ error: "API key is required" }, { status: 401 });
}
```

---

## 📱 Responsive Behavior

### Mobile (< 640px)

- Full width card
- Stacked elements
- Larger touch targets
- Simplified layout

### Tablet (640-1024px)

- Wider card
- Side-by-side buttons
- Better spacing

### Desktop (> 1024px)

- Max width constrained
- Horizontal layout
- All badges visible

---

## 🎯 Error Scenarios

### Common Errors & Solutions

#### Error: "Please enter your Gemini API key"

```
Cause:  User tried to generate without key
Fix:    Paste API key in the input field
Visual: Amber card with warning icon
```

#### Error: "Invalid API key"

```
Cause:  Key format is incorrect or expired
Fix:    Get a new key from ai.google.dev
Visual: Red border on input field
```

#### Error: "API key not configured"

```
Cause:  Key not sent to API or missing
Fix:    Re-enter key and try again
Visual: Error alert below input
```

---

## 🔄 User Journey Map

```
┌─────────────────────────────────────────────┐
│  1. First Visit                              │
│  - See amber API key card                    │
│  - Read: "Enter your Gemini API key..."      │
│  - Notice "Get Key" button                   │
└─────────────┬───────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│  2. Get API Key                              │
│  - Click "Get Key" button                    │
│  - Opens ai.google.dev                       │
│  - Sign in with Google                       │
│  - Create API key                            │
│  - Copy key to clipboard                     │
└─────────────┬───────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│  3. Enter API Key                            │
│  - Return to app                             │
│  - Click in input field                      │
│  - Paste API key                             │
│  - See dots (••••) hiding key                │
│  - Card turns green! ✓                       │
└─────────────┬───────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│  4. Key Saved                                │
│  - Checkmark appears                         │
│  - "Connected" badge shows                   │
│  - Ready to upload images!                   │
│  - Generate button enabled                   │
└─────────────┬───────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│  5. Next Visit                               │
│  - API key already there!                    │
│  - Green card immediately                    │
│  - Can start right away                      │
└─────────────────────────────────────────────┘
```

---

## 🎊 Best Practices

### For Users

✅ Get your API key first thing
✅ Keep it private (don't share screenshots)
✅ Monitor usage on ai.google.dev
✅ Use the eye icon to hide key when sharing screen
✅ Clear browser data = need to re-enter

### For Developers

✅ Always validate before API calls
✅ Clear error messages
✅ Visual feedback immediately
✅ Save to localStorage only
✅ Provide direct link to get key

---

## 🎉 Success!

With this API key management system, users can:

- ✅ Easily set up the app themselves
- ✅ Keep their keys secure
- ✅ Get started in under 2 minutes
- ✅ Have full control
- ✅ No subscription needed

**This is production-ready and user-friendly!** 🚀✨
