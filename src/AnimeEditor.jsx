import React, {useState} from 'react';

export default function AnimeEditor() {
  const [image,I] = useState('');
  const [prompt,P] = useState('');
  const [result,R] = useState('');
  const [busy,B] = useState(false);
  const [status,S] = useState('');

  async function edit() {
    if (!image || !prompt.trim() || busy) return;
    B(true);
    S('Editing image...');
    try {
      const response = await fetch('/api/edit-image',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({image,prompt})
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || 'Editing failed');
      R(data.image);
      S('Complete');
    } catch(e) {
      S(e.message);
    } finally {
      B(false);
    }
  }

  return <div className="panel">
    <h1>AI Image Editor</h1>
    <p className="muted">Upload artwork and describe your changes.</p>

    <input type="file" accept="image/jpeg,image/png,image/webp"
      disabled={busy}
      onChange={e=>{
        const file=e.target.files[0];
        if(!file)return;
        if(file.size>2000000){
          S('Please select an image under 2 MB.');
          return;
        }
        const reader=new FileReader();
        reader.onload=()=>{
          I(reader.result);
          R('');
          S('');
        };
        reader.readAsDataURL(file);
      }}/>

    {image && <img src={image} alt="Original artwork"
      style={{width:'100%',maxHeight:450,objectFit:'contain'}}/>}

    <textarea
      value={prompt}
      onChange={e=>P(e.target.value)}
      placeholder="Describe how you want to edit your image..."
      maxLength={4000}
      style={{width:'100%',minHeight:150,boxSizing:'border-box',
      padding:12,background:'#202735',color:'white',
      border:'1px solid #465064',borderRadius:8}}
    />

    <button className="primary"
      disabled={busy||!image||!prompt.trim()}
      onClick={edit}>
      {busy?'Editing...':'Generate Edit'}
    </button>

    <p role="status">{status}</p>

    {result && <>
      <h2>Edited image</h2>
      <img src={result} alt="Edited artwork"
        style={{width:'100%'}}/>
      <a href={result} download="aether-edit.jpg">
        Save image
      </a>
    </>}
  </div>
}
