import { BrowserRouter, Route, Routes } from "react-router-dom";
import GenerateImage from "./pages/generate-image";
import Chat from "./pages/chat";
import { useEffect } from "react";
import DevtoolAlert from "./pages/devtool-alert";
import NotFoundAlert from "./pages/404";
import Home from "./pages/home";
import Particles from "./blocks/Backgrounds/Particles/Particles";

export default function App() {
  useEffect(() => {
    const disableDevtool = ["chat", "image"];
    const detector = setInterval(() => {
      const currentPath = window.location.pathname.replace("/", "");
      if (!disableDevtool.includes(currentPath)) {
        return;
      }

      const time = Date.now();
      (() => {
        // eslint-disable-next-line no-debugger
        debugger;
      })();
      if (Date.now() - time > 50) {
        window.location.href = `/devtool?back=${currentPath}`;
      }
    }, 500);

    return () => {
      clearInterval(detector);
    };
  }, []);

  return (
    <>
      {/* Particles Background */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 0
      }}>
        <Particles
          particleCount={300}
          particleSpread={15}
          speed={0.7}
          particleColors={["#FFB81C", "#F1E5AC","#DAA520","#ea5b12","#ffffff"]}
          moveParticlesOnHover={true}
          particleHoverFactor={0.5}
          alphaParticles={true}
          particleBaseSize={150}
          sizeRandomness={1}
          cameraDistance={25}
          disableRotation={false}
        />
      </div>
      
      {/* Main Content */}
      <div style={{
        position: 'relative',
        zIndex: 10
      }}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/image" element={<GenerateImage />} />
            <Route path="/devtool" element={<DevtoolAlert />} />
            <Route path="*" element={<NotFoundAlert />} />
          </Routes>
        </BrowserRouter>
      </div>
    </>
  );
}
