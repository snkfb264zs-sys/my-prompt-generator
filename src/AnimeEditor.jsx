import React, {useState, useRef} from 'react';

export default function AnimeEditor() {
  const [image, setImage] = useState(null);
  const [brightness, B] = useState(100);
  const [contrast, C] = useState(100);
  const [saturation, S] = useState(100);
  const [rotation, R] = useState(0);
  const ref = useRef(null);

  const filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;

  function reset() {
    B(100); C(100); S(100); R(0);
  }

  function save() {
    const img = ref.current;
    if (!img || !img.naturalWidth) return;
    const canvas = document.createElement('canvas');
    const sideways = rotation % 180 !== 0;
    canvas.width = sideways ? img.naturalHeight : img.naturalWidth;
    canvas.height = sideways ? img.naturalWidth : img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rotation * Math.PI / 180);
    ctx.filter = filter;
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    const a = document.createElement('a');
    a.download = 'aether-edited.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  return <div className="panel">
    <h1>Anime Editor</h1>
    <p className="muted">Upload and customize your artwork.</p>
    <input type="file" accept="image/png,image/jpeg,image/webp"
      onChange={e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {setImage(reader.result); reset()};
        reader.readAsDataURL(file);
      }}/>
    {image && <>
      <div style={{overflow:'hidden',textAlign:'center',padding:20}}>
        <img ref={ref} src={image} alt="Editing preview"
          style={{maxWidth:'100%',maxHeight:500,filter,
          transform:`rotate(${rotation}deg)`}}/>
      </div>
      {[
        ['Brightness',brightness,B],
        ['Contrast',contrast,C],
        ['Saturation',saturation,S]
      ].map(([label,value,set]) =>
        <div key={label} style={{margin:'16px 0'}}>
          <label>{label}: {value}%</label>
          <input type="range" min="0" max="200"
            value={value} onChange={e=>set(Number(e.target.value))}/>
        </div>
      )}
      <button onClick={()=>R((rotation+90)%360)}>Rotate</button>
      <button onClick={reset}>Reset</button>
      <button className="primary" onClick={save}>Save image</button>
    </>}
  </div>
}
