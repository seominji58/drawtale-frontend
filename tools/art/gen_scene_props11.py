"""장면 물건 11차 (2026-12-11, 사용자 「그림 세 장 지금 만들어봐」): 글이 말하는데 그림이 없어 장면에 안 나오던 물건 셋.
continuity.ts 「글이 말하는 물건」의 남은 34문장 가운데 26문장(우주 안내소 19 · 정류장 5 · 돌기둥 2).
방법은 gen_scene_props.py 그대로(gpt-image-2 medium 장당 약 5센트, 이미 있는 파일은 건너뜀).

    python gen_scene_props11.py          # 생성
    python gen_scene_props11.py cut      # 오리기 → public/scenes/props/{이름}.webp + props-ar.json
"""

import sys

import gen_scene_props as base

base.OBJECTS = {
    # 나무 안내소(booth)는 외계 행성에 어색해 뺐다(11/12). 우주 · 행성 장면에만 쓴다
    "spacebooth": "a small friendly space information booth: a round silver-gray dome kiosk with one open service window, a short antenna with a little light on top and a small blue sign with a star symbol and no letters, front view, standing on the ground",
    "shelter": "a small town bus stop shelter: a simple light-blue roof on two thin posts, a short wooden bench under it and a round bus stop sign on a pole beside it with a simple bus symbol and no letters, front view at a slight angle",
    "stalactite": "a tall gray stone pillar inside a cave, a stalagmite column standing up from the ground, slightly bumpy and thicker at the bottom, with a few small pebbles at its base, side view",
}
base.SOLID = {"spacebooth", "stalactite"}

if __name__ == "__main__":
    base.ALL.mkdir(exist_ok=True)
    base.cut_all() if sys.argv[1:] == ["cut"] else base.generate()
