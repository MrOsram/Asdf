"use client";

import { MotionConfig } from "framer-motion";
import { Chrome, StageCut } from "./ui/Chrome";
import { useJourney } from "./JourneyContext";
import { IntroScene } from "./scenes/IntroScene";
import { IdentityScene } from "./scenes/IdentityScene";
import { HeightScene } from "./scenes/HeightScene";
import { WeightScene } from "./scenes/WeightScene";
import { ReactionTrial } from "./trials/ReactionTrial";
import { MathTrial } from "./trials/MathTrial";
import { MemoryTrial } from "./trials/MemoryTrial";
import { FocusTrial } from "./trials/FocusTrial";
import { AttentionTrial } from "./trials/AttentionTrial";
import { RevealScene } from "./scenes/RevealScene";
import { RegisterScene, SealedScene } from "./scenes/RegisterScene";
import type { Stage } from "@/lib/types";

function render(stage: Stage) {
  switch (stage) {
    case "intro":
      return <IntroScene />;
    case "identity":
      return <IdentityScene />;
    case "height":
      return <HeightScene />;
    case "weight":
      return <WeightScene />;
    case "reaction":
      return <ReactionTrial />;
    case "math":
      return <MathTrial />;
    case "memory":
      return <MemoryTrial />;
    case "focus":
      return <FocusTrial />;
    case "attention":
      return <AttentionTrial />;
    case "reveal":
      return <RevealScene />;
    case "register":
      return <RegisterScene />;
    case "sealed":
      return <SealedScene />;
    default:
      return <IntroScene />;
  }
}

export function Experience() {
  const { state } = useJourney();
  return (
    /* honours prefers-reduced-motion across every animated scene */
    <MotionConfig reducedMotion="user">
      <Chrome>
        <StageCut>{render(state.stage)}</StageCut>
      </Chrome>
    </MotionConfig>
  );
}
