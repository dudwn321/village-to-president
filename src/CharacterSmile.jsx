import React, { useEffect, useRef, useState } from 'react';
import './characterSmile.css';

const reactions = ['😊', '💛', '🥰', '✨', '💕', '😄'];

export default function CharacterSmile({ normal, smile, anger, angry }) {
  const [smiling, setSmiling] = useState(false);
  const [ready, setReady] = useState(false);
  const [reaction, setReaction] = useState(null);
  const reactionNumber = useRef(0);
  const previousEmoji = useRef(-1);
  const pose = useRef(null);
  const motion = useRef(null);
  const timer = useRef(null);

  useEffect(() => () => {
    clearTimeout(timer.current);
    motion.current?.cancel();
  }, []);

  function greet() {
    if (angry) return;
    clearTimeout(timer.current);
    setSmiling(true);
    const offset = 1 + Math.floor(Math.random() * (reactions.length - 1));
    previousEmoji.current = (previousEmoji.current + offset) % reactions.length;
    reactionNumber.current += 1;
    const side = Math.random() < .5 ? -1 : 1;
    setReaction({
      id: reactionNumber.current,
      emoji: reactions[previousEmoji.current],
      x: side * (27 + Math.random() * 9),
      y: 25 + Math.random() * 34,
    });
    if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      motion.current?.cancel();
      motion.current = pose.current?.animate?.([
        { transform: 'scale(1)' },
        { transform: 'scale(.97)', offset: .3 },
        { transform: 'scale(1.015)', offset: .65 },
        { transform: 'scale(1)' },
      ], { duration: 260, easing: 'ease-out' });
    }
    timer.current = setTimeout(() => setSmiling(false), 900);
  }

  return (
    <button type="button" className="careerSceneSmile" onClick={greet}
      aria-label={angry ? "분노한 캐릭터" : "캐릭터에게 인사하기"} aria-disabled={angry || undefined}>
      <span ref={pose}>
        <img className={angry || (smiling && ready) ? 'careerSmileHidden' : undefined} src={normal} alt="" draggable={false}/>
        <img className={!angry && smiling && ready ? 'careerSmileVisible' : 'careerSmileHidden'}
          src={smile} alt="" draggable={false} onLoad={() => setReady(true)}/>
        <img className={angry ? 'careerSmileVisible' : 'careerSmileHidden'} src={anger} alt="" draggable={false}/>
      </span>
      {reaction && !angry && (
        <span key={reaction.id} className="careerSmileReaction" aria-hidden="true"
          style={{ '--reaction-offset': reaction.x + 'cqw', top: reaction.y + '%' }}
          onAnimationEnd={() => setReaction(current => current?.id === reaction.id ? null : current)}>
          {reaction.emoji}
        </span>
      )}
    </button>
  );
}
