import React from 'react';
import './characterScenes.css';
import familyBackground from './assets/family.webp';
import CharacterSmile from './CharacterSmile.jsx';

const asset = (name) => import.meta.env.BASE_URL + 'career-scenes-v1/' + name;
const backgrounds = {
  selection: 'selection', village: 'village', mayor: 'mayor', governor: 'governor',
  seoul: 'seoul', president: 'president', campaign: 'campaign', gap: 'gap-office',
  results: 'results', family: 'family', hall: 'hall',
};

export function avatarIds(gender) {
  const prefix = gender === '여성' ? 'w' : 'm';
  return [1, 2, 3, 4, 5].map(number => prefix + '0' + number);
}

export function avatarId(gender, index) {
  return avatarIds(gender)[index] ?? avatarIds(gender)[0];
}

export function CharacterScene({ scene, player, children, eager = false, interactive = false, expression }) {
  const background = Object.hasOwn(backgrounds, scene) ? backgrounds[scene] : 'village';
  const storedId = player?.avatarId;
  const id = /^[mw]0[1-5]$/.test(storedId ?? '') ? storedId :
    expression ? avatarId(player?.gender, Number(player?.face)) : undefined;
  const suffix = {smile: 's', cry: 'c', anger: 'a'}[expression] ?? '';
  const imageLabel = {smile: '웃는 캐릭터', cry: '우는 캐릭터', anger: '분노한 캐릭터'}[expression] ?? '선택한 캐릭터';
  const hasSprite = typeof id === 'string' && /^[mw]0[1-5]$/.test(id);
  return (
    <div className={`careerScene${scene === 'selection' ? ' careerSceneSelection' : ''}`}
      style={{ backgroundImage: `url("${scene === 'family' ? familyBackground : asset(background + '.webp')}")` }}>
      {hasSprite
        ? (interactive ? <CharacterSmile key={id} normal={asset(id + '.png')} smile={asset(id + 's.png')} anger={asset(id + 'a.png')} angry={expression === 'anger'}/> : <img className="careerSceneSprite" src={asset(id + suffix + '.png')} alt={imageLabel} loading={eager ? 'eager' : 'lazy'} draggable={false}/>)
        : children && <div className="careerSceneLegacy">{children}</div>}
    </div>
  );
}

export function CharacterPicker({ gender, selectedIndex, onSelect }) {
  const ids = avatarIds(gender);
  return (
    <>
      <CharacterScene scene="selection" player={{ avatarId: avatarId(gender, selectedIndex) }} eager/>
      <div className="careerAvatarOptions" role="group" aria-label="캐릭터 외형">
        {ids.map((id, index) => (
          <button key={id} type="button" aria-pressed={selectedIndex === index}
            onClick={() => onSelect(index)}>
            <img src={asset(id + '.png')} alt="" draggable={false}/>
            <span>{index + 1}번</span>
          </button>
        ))}
      </div>
    </>
  );
}
