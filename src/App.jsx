import React, { useState } from "react";

const initialImage = {
  subject: "",
  scene: "",
  pose: "",
  clothing: "",
  expression: "",
  camera: "iPhone front camera",
  framing: "Candid, natural framing",
  lighting: "Natural lighting",
  style: "Photorealistic",
  quality: "Maximum available detail",
  resolution: "Highest supported by the generation model",
  aspect: "9:16",
  focus: "Keep the entire scene naturally sharp",
  identity: "Preserve each reference subject's recognizable features",
  realism: "Natural photographic realism",
  detail: "Realistic skin texture, fine details and natural imperfections",
  negative: "No morphing, no identity drift, no extra fingers or limbs, no duplicated people, no distorted anatomy, no artificial skin, no unwanted objects, no text, no watermark, no plastic-looking faces, no inconsistent clothing or background."
};

const initialVideo = {
  subject: "",
  action: "",
  environment: "",
  camera: "Handheld camera",
  cameraMove: "Subtle natural handheld movement",
  movement: "Natural, physically believable movement",
  duration: "5 seconds",
  fps: "60 FPS target (if supported)",
  resolution: "Highest supported resolution",
  lighting: "Natural lighting",
  effects: "Realistic motion blur, subtle camera shake when appropriate",
  continuity: "Keep faces, clothing, body proportions and background consistent throughout",
  negative: "No morphing, flickering, frame warping, identity changes, unnatural movement, duplicated subjects, jitter, sudden scene changes or distorted anatomy."
};

const roleOptions = ["Identity / subject", "Pose / body position", "Clothing / styling", "Scene / environment", "Lighting / color", "Composition / camera", "General reference"];

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [tab, setTab] = useState("image");
  const [image, setImage] = useState(initialImage);
  const [video, setVideo] = useState(initialVideo);
  const [references, setReferences] = useState([]);
  const [analysisFile, setAnalysisFile] = useState(null);
  const [analysisNotes, setAnalysisNotes] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");
  const [promptStyle, setPromptStyle] = useState("Detailed natural-language prompt");

  const inputStyle = {
    width: "100%", padding: "13px", borderRadius: "10px",
    border: "1px solid #303747", background: "#111722", color: "#f4f5f8",
    fontSize: "14px", outline: "none", boxSizing: "border-box"
  };
  const labelStyle = {
    display: "block", color: "#aab4c5", fontSize: "12px",
    marginBottom: "8px", fontWeight: 700, letterSpacing: ".04em"
  };
  const buttonStyle = {
    padding: "12px 17px", background: "#8b5cf6", color: "white",
    border: "none", borderRadius: "10px", fontWeight: 750,
    cursor: "pointer", fontSize: "14px"
  };
  const cardStyle = {
    background: "#151c28", border: "1px solid #293346",
    borderRadius: "15px", padding: "19px", marginBottom: "17px"
  };

  function updateImage(key, value) { setImage(old => ({ ...old, [key]: value })); }
  function updateVideo(key, value) { setVideo(old => ({ ...old, [key]: value })); }

  function addReferenceFiles(fileList) {
    const files = Array.from(fileList || []).filter(file => file.type.startsWith("image/"));
    setReferences(old => [...old, ...files.map(file => ({
      id: makeId(), file, name: file.name, url: URL.createObjectURL(file), role: "General reference"
    }))]);
  }

  function removeReference(id) {
    setReferences(old => {
      const item = old.find(ref => ref.id === id);
      if (item) URL.revokeObjectURL(item.url);
      return old.filter(ref => ref.id !== id);
    });
  }

  function buildReferenceInstructions() {
    if (!references.length) return "No reference images attached.";
    return references.map((ref, index) => `${index + 1}. ${ref.role}: ${ref.name}. Use this image only for the assigned reference purpose; do not unintentionally copy unrelated elements.`).join("\n");
  }

  function buildImagePrompt() {
    const prompt = `IMAGE GENERATION PROMPT\nOutput format: ${promptStyle}\n\nSUBJECT\n${image.subject || "Use the uploaded references and the user's description to define the subject."}\n\nSCENE / ENVIRONMENT\n${image.scene || "Use the described or referenced environment."}\n\nPOSE / BODY POSITION\n${image.pose || "Use the specified pose or pose reference; preserve natural anatomy."}\n\nCLOTHING / STYLING\n${image.clothing || "Follow the clothing reference or the user's description."}\n\nFACIAL EXPRESSION\n${image.expression || "Natural, context-appropriate expression."}\n\nREFERENCE IMAGE MAP\n${buildReferenceInstructions()}\n\nCAMERA / COMPOSITION\nCamera: ${image.camera}\nFraming: ${image.framing}\nFocus: ${image.focus}\nAspect ratio: ${image.aspect}\n\nLIGHTING / STYLE\nLighting: ${image.lighting}\nVisual style: ${image.style}\nRealism: ${image.realism}\n\nQUALITY TARGETS\nDetail: ${image.quality}\nResolution target: ${image.resolution}\nDetail guidance: ${image.detail}\n\nIDENTITY / CONSISTENCY\n${image.identity}. Keep each subject's visible distinguishing characteristics consistent with their own reference. Do not blend identities or transfer features between people. Preserve realistic proportions and natural anatomy.\n\nNEGATIVE PROMPT\n${image.negative}\n\nFINAL DIRECTION\nCreate a coherent image that follows the scene and reference hierarchy above. Prioritize believable photographic detail, consistent identity, natural lighting, realistic anatomy and an unforced composition. Treat resolution and quality values as targets subject to the selected generation model's capabilities.`;
    setOutput(prompt);
    setNotice("Image prompt built. Reference files are listed as instructions; they are not sent to an image model by this page yet.");
  }

  function buildVideoPrompt() {
    const prompt = `VIDEO GENERATION PROMPT\n\nSUBJECT\n${video.subject || "User-defined subject"}\n\nACTION / MOVEMENT\n${video.action || "Describe the action clearly, including its beginning, middle and end."}\n\nENVIRONMENT\n${video.environment || "Maintain a coherent environment throughout the clip."}\n\nCAMERA\nCamera type: ${video.camera}\nCamera movement: ${video.cameraMove}\n\nMOTION / PERFORMANCE\n${video.movement}\nContinuity: ${video.continuity}\n\nOUTPUT TARGETS\nDuration: ${video.duration}\nFrame-rate target: ${video.fps}\nResolution target: ${video.resolution}\n\nLIGHTING / EFFECTS\nLighting: ${video.lighting}\nEffects: ${video.effects}\n\nNEGATIVE PROMPT\n${video.negative}\n\nFINAL DIRECTION\nMaintain temporal consistency from the first frame to the last. Motion should have believable weight, timing, contact and follow-through. Use natural motion blur that matches the movement and shutter feel. Keep facial features, clothing, body proportions, scene layout and lighting stable unless the action explicitly changes them. Frame rate and resolution are targets subject to the selected video model's actual output capabilities.`;
    setOutput(prompt);
    setNotice("Video prompt built. Actual video rendering requires a connected generation provider.");
  }

  function buildAnalysisPrompt() {
    const prompt = `IMAGE-TO-PROMPT ANALYSIS REQUEST\n\nAnalyze the selected image as a visual reference. Describe only what is actually visible; mark uncertain details as uncertain and do not invent hidden information.\n\nEXTRACT THESE DETAILS\n1. Number of visible subjects and their placement in the frame.\n2. Visible appearance, clothing, accessories and distinguishing features, without guessing identity.\n3. Pose, gesture, body orientation and interaction.\n4. Camera viewpoint, lens perspective, distance, framing and crop.\n5. Scene, background objects and spatial relationships.\n6. Lighting direction, softness, color temperature, exposure and shadows.\n7. Color palette, textures and materials.\n8. Photographic qualities, sharpness, grain, motion blur and depth of field.\n9. Details that must remain unchanged to recreate the composition.\n10. A final structured generation prompt and a separate negative prompt.\n\nUSER NOTES\n${analysisNotes || "Preserve the source composition and all clearly visible details."}\n\nIMPORTANT\nDo not claim to have inspected the image unless an image-capable AI service actually receives it. Do not infer unseen details. Preserve the original image's visual intent.`;
    setOutput(prompt);
    setNotice("Analysis instructions prepared. Automatic visual analysis is not connected yet; this is a prompt template, not an image interpretation.");
  }

  async function copyPrompt() {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setNotice("Clipboard access was blocked. Select the prompt text and copy it manually.");
    }
  }

  function downloadPrompt() {
    if (!output) return;
    const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `private-studio-${tab}-prompt.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function Field({ label, value, onChange, placeholder, options, multiline }) {
    return <div style={{ marginBottom: 19 }}>
      <label style={labelStyle}>{label}</label>
      {options ? <select style={inputStyle} value={value} onChange={e => onChange(e.target.value)}>
        {options.map(option => <option key={option} value={option}>{option}</option>)}
      </select> : multiline ? <textarea style={{ ...inputStyle, minHeight: 90, resize: "vertical" }} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} /> :
      <input style={inputStyle} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />}
    </div>;
  }

  function ReferenceManager() {
    return <section style={cardStyle}>
      <h3 style={{ marginTop: 0 }}>Reference image library</h3>
      <p style={{ color: "#929eb0", fontSize: 13, lineHeight: 1.6 }}>Add multiple images and assign a purpose to each one. This helps the prompt describe which reference controls identity, pose, clothing or scene.</p>
      <label style={{ display: "block", textAlign: "center", border: "2px dashed #48516a", borderRadius: 12, padding: 22, cursor: "pointer", color: "#c4b5fd" }}>
        <div style={{ fontSize: 26 }}>ï¼</div> Add reference images
        <input type="file" accept="image/*" multiple onChange={e => addReferenceFiles(e.target.files)} hidden />
      </label>
      {references.length > 0 && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(145px,1fr))", gap: 12, marginTop: 15 }}>
        {references.map(ref => <div key={ref.id} style={{ minWidth: 0 }}>
          <img src={ref.url} alt={ref.name} style={{ width: "100%", height: 125, objectFit: "cover", borderRadius: 9, background: "#0d131d" }} />
          <div style={{ fontSize: 11, color: "#aab4c5", margin: "6px 0", overflowWrap: "anywhere" }}>{ref.name}</div>
          <select aria-label={`Role for ${ref.name}`} style={{ ...inputStyle, padding: 8, fontSize: 11 }} value={ref.role} onChange={e => setReferences(old => old.map(item => item.id === ref.id ? { ...item, role: e.target.value } : item))}>
            {roleOptions.map(role => <option key={role}>{role}</option>)}
          </select>
          <button onClick={() => removeReference(ref.id)} style={{ marginTop: 7, background: "transparent", color: "#fb7185", border: 0, padding: 5, cursor: "pointer" }}>Remove</button>
        </div>)}
      </div>}
    </section>;
  }

  return <div style={{ minHeight: "100vh", background: "#090d14", color: "#f4f5f8", fontFamily: "Inter, system-ui, sans-serif" }}>
    <style>{`
      * { box-sizing: border-box; }
      button:hover { filter: brightness(1.12); }
      input:focus, textarea:focus, select:focus { border-color: #8b5cf6 !important; }
      .navitem { padding: 12px 15px; border: 1px solid #293346; background: #151c28; color: #b9c2d2; border-radius: 10px; cursor: pointer; font-weight: 700; white-space: nowrap; }
      .navitem.active { background: #30204d; color: #c4a5fd; border-color: #8b5cf6; }
      .workspace { width: min(1050px, 100%); margin: auto; padding: 25px 18px 60px; }
      .columns { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 15px; }
      @media(max-width:650px) { .columns { grid-template-columns: 1fr; } .workspace { padding: 18px 12px 40px; } }
    `}</style>

    <header style={{ borderBottom: "1px solid #252e3c", padding: "17px 20px", background: "#0d131d" }}>
      <div style={{ maxWidth: 1050, margin: "auto", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <div><div style={{ fontWeight: 850, fontSize: 19 }}><span style={{ color: "#a78bfa" }}>â¦</span> PRIVATE STUDIO</div><div style={{ color: "#8491a5", fontSize: 11, marginTop: 4 }}>PERSONAL AI CREATIVE WORKSPACE</div></div>
        <div style={{ border: "1px solid #245c43", color: "#55d69b", padding: "7px 11px", borderRadius: 20, fontSize: 11, whiteSpace: "nowrap" }}>â PRIVATE WORKSPACE</div>
      </div>
    </header>

    <main className="workspace">
      <section style={{ margin: "12px 0 26px" }}>
        <div style={{ color: "#a78bfa", fontSize: 12, fontWeight: 800 }}>YOUR PERSONAL CREATIVE STUDIO</div>
        <h1 style={{ fontSize: "clamp(27px,5vw,39px)", margin: "10px 0" }}>Create without limits.</h1>
        <p style={{ color: "#929eb0", lineHeight: 1.7, fontSize: 14 }}>Build detailed image and video prompts. Organize references. Control the details.</p>
      </section>

      <nav style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 17 }}>
        {[["image", "â¦ Image Studio"], ["video", "â¶ Video Studio"], ["analyze", "â Image to Prompt"]].map(([id, title]) => <button key={id} className={`navitem ${tab === id ? "active" : ""}`} onClick={() => { setTab(id); setOutput(""); setNotice(""); }}>{title}</button>)}
      </nav>

      {tab === "image" && <>
        <section style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>Image creation</h3>
          <p style={{ color: "#929eb0", fontSize: 13 }}>Describe the result you want. Use the reference library below to assign separate roles to your images.</p>
          <Field label="SUBJECT" value={image.subject} onChange={v => updateImage("subject", v)} placeholder="Describe the subject or subjects..." />
          <Field label="ENVIRONMENT / SCENE" value={image.scene} onChange={v => updateImage("scene", v)} placeholder="Location, background, surroundings..." />
          <Field label="POSE / BODY POSITION" value={image.pose} onChange={v => updateImage("pose", v)} placeholder="Pose, posture, interaction and positioning..." />
          <div className="columns">
            <Field label="CLOTHING / STYLING" value={image.clothing} onChange={v => updateImage("clothing", v)} placeholder="Outfit, accessories, materials..." />
            <Field label="FACIAL EXPRESSION" value={image.expression} onChange={v => updateImage("expression", v)} placeholder="Expression and gaze..." />
          </div>
        </section>
        <section style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>Camera and appearance</h3>
          <div className="columns">
            <Field label="CAMERA" value={image.camera} onChange={v => updateImage("camera", v)} options={["iPhone front camera", "iPhone rear camera", "DSLR camera", "Professional cinema camera", "Handheld camera", "Custom camera"]} />
            <Field label="FRAMING" value={image.framing} onChange={v => updateImage("framing", v)} options={["Candid, natural framing", "Close-up", "Medium shot", "Full-body shot", "Wide environmental shot", "Exact reference composition"]} />
            <Field label="LIGHTING" value={image.lighting} onChange={v => updateImage("lighting", v)} options={["Natural lighting", "Soft indoor lighting", "Direct on-camera flash", "Golden hour", "Night photography", "Studio lighting", "Custom lighting"]} />
            <Field label="VISUAL STYLE" value={image.style} onChange={v => updateImage("style", v)} options={["Photorealistic", "Raw iPhone photography", "Professional photography", "Documentary photography", "Cinematic realism"]} />
            <Field label="ASPECT RATIO" value={image.aspect} onChange={v => updateImage("aspect", v)} options={["9:16", "3:4", "4:5", "1:1", "16:9", "Custom"]} />
            <Field label="IDENTITY CONSISTENCY" value={image.identity} onChange={v => updateImage("identity", v)} options={["Preserve each reference subject's recognizable features", "Consistent original character", "Create a new original subject"]} />
            <Field label="DETAIL QUALITY" value={image.quality} onChange={v => updateImage("quality", v)} options={["Maximum available detail", "Natural photographic detail", "Fine texture and skin detail", "Custom"]} />
            <Field label="RESOLUTION TARGET" value={image.resolution} onChange={v => updateImage("resolution", v)} options={["Highest supported by the generation model", "4K target if supported", "8K target if supported", "Custom"]} />
            <Field label="FOCUS / DEPTH OF FIELD" value={image.focus} onChange={v => updateImage("focus", v)} options={["Keep the entire scene naturally sharp", "Natural lens depth of field", "Subject sharp, background softly focused", "Match reference image"]} />
            <Field label="REALISM" value={image.realism} onChange={v => updateImage("realism", v)} options={["Natural photographic realism", "Documentary realism", "Professional photography", "Cinematic realism"]} />
          </div>
          <Field label="REALISM / DETAIL NOTES" value={image.detail} onChange={v => updateImage("detail", v)} multiline />
          <Field label="NEGATIVE PROMPT" value={image.negative} onChange={v => updateImage("negative", v)} multiline />
        </section>
        <ReferenceManager />
        <section style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>Prompt format</h3>
          <Field label="OUTPUT STYLE" value={promptStyle} onChange={setPromptStyle} options={["Detailed natural-language prompt", "Structured technical prompt", "Compact prompt"]} />
          <button style={{ ...buttonStyle, width: "100%" }} onClick={buildImagePrompt}>â¦ Build my image prompt</button>
          <p style={{ color: "#929eb0", fontSize: 11, lineHeight: 1.6, marginBottom: 0 }}>The prompt builder does not block content based on an NSFW/non-NSFW toggle. Any connected image provider may still apply its own usage rules.</p>
        </section>
      </>}

      {tab === "video" && <>
        <section style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>Video prompt studio</h3>
          <p style={{ color: "#929eb0", fontSize: 13 }}>Plan the action, camera behavior, temporal consistency, effects and output targets.</p>
          <Field label="SUBJECT" value={video.subject} onChange={v => updateVideo("subject", v)} placeholder="Describe the subject..." />
          <Field label="ACTION / MOVEMENT" value={video.action} onChange={v => updateVideo("action", v)} placeholder="Describe exactly what happens from start to finish..." multiline />
          <Field label="ENVIRONMENT" value={video.environment} onChange={v => updateVideo("environment", v)} placeholder="Describe the setting and background..." />
          <div className="columns">
            <Field label="CAMERA TYPE" value={video.camera} onChange={v => updateVideo("camera", v)} options={["Handheld camera", "Static camera", "Tracking shot", "First-person POV", "Dolly movement", "Pan and tilt"]} />
            <Field label="CAMERA MOVEMENT" value={video.cameraMove} onChange={v => updateVideo("cameraMove", v)} options={["Subtle natural handheld movement", "Locked-off / tripod", "Slow push-in", "Smooth tracking", "Pan following action", "User-defined movement"]} />
            <Field label="MOTION STYLE" value={video.movement} onChange={v => updateVideo("movement", v)} options={["Natural, physically believable movement", "Smooth cinematic motion", "Slow motion", "Fast energetic movement", "Realistic handheld motion"]} />
            <Field label="DURATION" value={video.duration} onChange={v => updateVideo("duration", v)} options={["5 seconds", "10 seconds", "15 seconds", "30 seconds", "60 seconds"]} />
            <Field label="FRAME RATE TARGET" value={video.fps} onChange={v => updateVideo("fps", v)} options={["24 FPS", "30 FPS", "60 FPS", "120 FPS if supported", "Custom"]} />
            <Field label="RESOLUTION TARGET" value={video.resolution} onChange={v => updateVideo("resolution", v)} options={["Highest supported resolution", "4K target if supported", "8K target if supported", "Custom"]} />
            <Field label="LIGHTING" value={video.lighting} onChange={v => updateVideo("lighting", v)} options={["Natural lighting", "Soft indoor lighting", "Night lighting", "Direct flash", "Cinematic lighting"]} />
            <Field label="EFFECTS" value={video.effects} onChange={v => updateVideo("effects", v)} options={["Realistic motion blur, subtle camera shake when appropriate", "Natural motion blur", "Smooth transitions", "Slow-motion effects", "Subtle lens effects", "Custom effects"]} />
          </div>
          <Field label="TEMPORAL CONSISTENCY" value={video.continuity} onChange={v => updateVideo("continuity", v)} multiline />
          <Field label="NEGATIVE PROMPT" value={video.negative} onChange={v => updateVideo("negative", v)} multiline />
          <button style={{ ...buttonStyle, width: "100%" }} onClick={buildVideoPrompt}>â¶ Build my video prompt</button>
        </section>
        <ReferenceManager />
      </>}

      {tab === "analyze" && <section style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>Image-to-prompt analyzer</h3>
        <p style={{ color: "#929eb0", fontSize: 13, lineHeight: 1.7 }}>Choose an image you want to recreate. The analysis template is ready, but actual visual understanding requires connecting a vision AI service.</p>
        <label style={{ display: "block", padding: 25, textAlign: "center", border: "2px dashed #48516a", borderRadius: 12, color: "#c4b5fd", cursor: "pointer" }}>
          <div style={{ fontSize: 30 }}>â</div>{analysisFile ? "Choose a different image" : "Select an image to analyze"}
          <input type="file" accept="image/*" onChange={e => { const file = e.target.files?.[0]; if (file) { if (analysisFile?.url) URL.revokeObjectURL(analysisFile.url); setAnalysisFile({ file, name: file.name, url: URL.createObjectURL(file) }); } }} hidden />
        </label>
        {analysisFile && <div style={{ marginTop: 14 }}><img src={analysisFile.url} alt="Selected analysis reference" style={{ display: "block", width: "100%", maxHeight: 280, objectFit: "contain", borderRadius: 10, background: "#0d131d" }} /><div style={{ color: "#aab4c5", fontSize: 12, marginTop: 6 }}>{analysisFile.name}</div></div>}
        <div style={{ marginTop: 18 }}><Field label="ADDITIONAL INSTRUCTIONS" value={analysisNotes} onChange={setAnalysisNotes} placeholder="What should the analysis pay special attention to?" multiline /></div>
        <button style={{ ...buttonStyle, width: "100%" }} onClick={buildAnalysisPrompt}>â Prepare analysis instructions</button>
        <p style={{ fontSize: 12, color: "#929eb0", lineHeight: 1.6, marginTop: 14 }}>The selected image is previewed locally in this browser. It is not automatically uploaded to an AI service by this version.</p>
      </section>}

      <section style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <h3 style={{ margin: 0 }}>Your generated prompt</h3><span style={{ color: "#55d69b", fontSize: 11 }}>â LOCAL WORKSPACE</span>
        </div>
        {notice && <p role="status" style={{ color: "#c4b5fd", fontSize: 12, lineHeight: 1.5 }}>{notice}</p>}
        <textarea readOnly value={output} placeholder="Your finished prompt will appear here..." style={{ ...inputStyle, minHeight: 240, marginTop: 17, lineHeight: 1.7, resize: "vertical" }} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 }}>
          <button disabled={!output} style={{ ...buttonStyle, opacity: output ? 1 : .45 }} onClick={copyPrompt}>{copied ? "â Copied!" : "Copy prompt"}</button>
          <button disabled={!output} style={{ ...buttonStyle, background: "#273247", opacity: output ? 1 : .45 }} onClick={downloadPrompt}>Download .txt</button>
        </div>
      </section>

      <footer style={{ borderTop: "1px solid #252e3c", padding: "25px 0", textAlign: "center", color: "#687589", fontSize: 11 }}>
        PRIVATE STUDIO Â· PERSONAL CREATIVE WORKSPACE<div style={{ marginTop: 7 }}>Your workspace. Your creative control.</div>
      </footer>
    </main>
  </div>;
}
