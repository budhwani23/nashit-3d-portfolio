import { Component, ErrorInfo, ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { DeskScene, DeskSceneProps } from './DeskScene';

class WebGLErrorBoundary extends Component<
  { children: ReactNode; onFallback: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D Desk Canvas error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#f4e1c8] p-6 text-center">
          <div className="max-w-md rounded-2xl border border-stone-300 bg-white/95 p-6 shadow-xl">
            <h2 className="font-display text-xl font-bold text-stone-900">3D View Unavailable</h2>
            <p className="mt-2 text-sm text-stone-600">
              WebGL could not initialize in this browser context. You can still view Nashit&apos;s full
              resume directly.
            </p>
            <button
              type="button"
              onClick={this.props.onFallback}
              className="mt-4 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-500"
            >
              Open 2D Resume
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export interface DeskCanvasProps extends DeskSceneProps {
  onOpenResume: () => void;
}

export function DeskCanvas({ onOpenResume, ...sceneProps }: DeskCanvasProps) {
  return (
    <div className="absolute inset-0 h-full w-full">
      <WebGLErrorBoundary onFallback={onOpenResume}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 42, near: 0.2, far: 260, position: [0, 15.5, 33] }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <DeskScene {...sceneProps} />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
