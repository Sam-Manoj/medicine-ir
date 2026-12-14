'use client';

import React from 'react';
import Script from 'next/script';

export default function SplineHero() {
  return (
    <>
      <Script
        src="https://cdn.spline.design/@splinetool/viewer@2.0.46/build/spline-viewer.js"
        type="module"
      />
      <spline-viewer
        loading-anim-type="spinner-small-dark"
        url="https://prod.spline.design/9M7rNibgJVYYJCkb/scene.splinecode"
      />
    </>
  );
}