'use client';

// Pantalla LED del escenario: reproduce el video del evento (o su imagen si no hay video).
import { useEffect, useState } from 'react';
import * as THREE from 'three';

const isVideo = (url) => /\.(mp4|webm)(\?|$)/i.test(url || '');

export default function StageScreen({ videoUrl, imageUrl, width, position }) {
  const [texture, setTexture] = useState(null);

  useEffect(() => {
    let disposed = false;
    let tex;
    let video;

    function loadImage() {
      if (!imageUrl) return;
      new THREE.TextureLoader().setCrossOrigin('anonymous').load(imageUrl, (t) => {
        if (disposed) return t.dispose();
        t.colorSpace = THREE.SRGBColorSpace;
        tex = t;
        setTexture(t);
      });
    }

    if (isVideo(videoUrl)) {
      video = document.createElement('video');
      Object.assign(video, { crossOrigin: 'anonymous', muted: true, loop: true, playsInline: true, autoplay: true, preload: 'auto' });
      video.setAttribute('playsinline', '');
      video.src = videoUrl;
      video.addEventListener('error', loadImage, { once: true });
      video.addEventListener(
        'loadeddata',
        () => {
          if (disposed) return;
          tex = new THREE.VideoTexture(video);
          tex.colorSpace = THREE.SRGBColorSpace;
          setTexture(tex);
        },
        { once: true }
      );
      video.play().catch(() => {});
    } else {
      loadImage();
    }

    return () => {
      disposed = true;
      tex?.dispose();
      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
    };
  }, [videoUrl, imageUrl]);

  const height = (width * 9) / 16;
  return (
    <group position={position}>
      {/* marco */}
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[width + 0.35, height + 0.35, 0.1]} />
        <meshStandardMaterial color="#09070b" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh>
        <planeGeometry args={[width, height]} />
        {texture ? (
          <meshBasicMaterial map={texture} toneMapped={false} />
        ) : (
          <meshBasicMaterial color="#1b1430" toneMapped={false} />
        )}
      </mesh>
      {/* luz que la pantalla proyecta sobre el escenario */}
      <pointLight position={[0, 0, 2.5]} intensity={18} distance={14} color="#9fb4ff" />
    </group>
  );
}
