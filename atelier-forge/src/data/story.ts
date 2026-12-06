/** 雾境炼金铺 · 九章主线对白（3 幕 × 3 章） */

export interface StoryLine {
  speaker: string;
  text: string;
}

export interface StoryAct {
  id: number;
  name: string;
  blurb: string;
  chapterRange: [number, number];
}

export interface StoryChapter {
  id: number;
  actId: number;
  title: string;
  summary: string;
  goalText: string;
  townScene: StoryLine[];
  dungeonIntro: StoryLine[];
  clearScene: StoryLine[];
  rewardBlurb: string;
}

export const STORY_ACTS: StoryAct[] = [
  {
    id: 1,
    name: '起炉',
    blurb: '雾=危险。学会与苔径雾廊相处，作出第一次互斥选择。',
    chapterRange: [1, 3],
  },
  {
    id: 2,
    name: '镇影',
    blurb: '雾影=记忆。收容或封存，银苔竖井里的回声。',
    chapterRange: [4, 6],
  },
  {
    id: 3,
    name: '契约',
    blurb: '铺中雾与逆炼。写下还忆或封缄的最终契约。',
    chapterRange: [7, 9],
  },
];

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 1,
    actId: 1,
    title: '重新点亮炉火',
    summary:
      '你继承雾镇边缘的旧炼金铺。炉灰还温，门外的雾已贴到门槛。',
    goalText: '炼成愈伤软膏，并完成一次雾廊短途。',
    townScene: [
      {
        speaker: '镇长阿洛',
        text: '孩子，钥匙给你了。铺子空了三年，可炉心……据说还在睡。',
      },
      {
        speaker: '学徒小苇',
        text: '我打扫过台面！月露瓶子只碎了……好吧三个。',
      },
      {
        speaker: '游商苔婆',
        text: '浅层有月露和烬根。别贪深，活着回来才算会做生意。',
      },
      {
        speaker: '你',
        text: '先把炉火点着。药香起来，雾才会退半寸。',
      },
    ],
    dungeonIntro: [
      {
        speaker: '你',
        text: '雾廊入口像一口潮湿的井。灯芯刚亮，墙上的银苔就微微反光。',
      },
    ],
    clearScene: [
      {
        speaker: '学徒小苇',
        text: '软膏好香！伤口不刺啦。',
      },
      {
        speaker: '镇长阿洛',
        text: '镇口的伤员今晚能睡了。铺子亮着，人心就稳一半。',
      },
      {
        speaker: '守夜人灰',
        text: '雾退了一指宽。别高兴太早——它会再贴回来。',
      },
    ],
    rewardBlurb: '澄心茶的配方在烟灰里显形。',
  },
  {
    id: 2,
    actId: 1,
    title: '雾中二选一',
    summary: '雾丝既能显影，也能驱散。两条路只能走一条。',
    goalText: '调查雾丝抉择，炼成显影墨或驱雾香，再走通一次雾廊。',
    townScene: [
      {
        speaker: '游商苔婆',
        text: '残页上写着：显影墨见隐物，驱雾香推雾墙。选一面，另一面从书里消失。',
      },
      {
        speaker: '学徒小苇',
        text: '我该盼您看见更多，还是盼您少受伤？',
      },
      {
        speaker: '守夜人灰',
        text: '我不管墨还是香。铃响就行。',
      },
      {
        speaker: '你',
        text: '那就调查清楚，再下雾廊。',
      },
    ],
    dungeonIntro: [
      {
        speaker: '你',
        text: '腰间的药气味改了雾的形状——像有人在前方替你擦玻璃。',
      },
    ],
    clearScene: [
      {
        speaker: '游商苔婆',
        text: '选完了？好。雾只认一次。',
      },
      {
        speaker: '镇长阿洛',
        text: '无论显影还是驱雾，镇口今晚都更稳一点。',
      },
      {
        speaker: '炉灵残响',
        text: '……钟……要响了……',
      },
    ],
    rewardBlurb: '互斥选择落定；雾钟的余音从深处传来。',
  },
  {
    id: 3,
    actId: 1,
    title: '雾钟敲响',
    summary: '雾钟兽守着第一幕的门。',
    goalText: '在雾廊击败雾钟兽。',
    townScene: [
      {
        speaker: '守夜人灰',
        text: '钟声不是报时。是提醒：雾会吃记忆。',
      },
      {
        speaker: '你',
        text: '那就去把门敲开。',
      },
    ],
    dungeonIntro: [
      {
        speaker: '你',
        text: '钟舌摆动，雾一颤一颤地退。',
      },
    ],
    clearScene: [
      {
        speaker: '镇长阿洛',
        text: '起炉之幕算过去了。下一幕，雾影会有名字。',
      },
      {
        speaker: '炉灵残响',
        text: '炉火……加护……',
      },
    ],
    rewardBlurb: '幕末炉火加护生效；进入镇影。',
  },
  {
    id: 4,
    actId: 2,
    title: '雾影有名',
    summary: '雾影带着被吃掉的记忆。',
    goalText: '完成银苔竖井一次短途。',
    townScene: [
      {
        speaker: '学徒小苇',
        text: '它们叫我的小名……可我没告诉过雾。',
      },
      {
        speaker: '你',
        text: '先把竖井走通，再谈名字。',
      },
    ],
    dungeonIntro: [
      {
        speaker: '你',
        text: '银苔成片，像一层冷色的皮肤。',
      },
    ],
    clearScene: [
      {
        speaker: '镇长阿洛',
        text: '竖井通了。下一桩更难——归还，还是封存。',
      },
    ],
    rewardBlurb: '守护油的气味留在袖口。',
  },
  {
    id: 5,
    actId: 2,
    title: '归还或封存',
    summary: '互斥②：把回声还给雾影，或封进墨瓶。',
    goalText: '完成回声抉择并炼成对应配方。',
    townScene: [
      {
        speaker: '炉灵残响',
        text: '还……或封……都要付……',
      },
      {
        speaker: '镇长阿洛',
        text: '还忆的人夜里会哭；封存的人好睡。',
      },
    ],
    dungeonIntro: [
      {
        speaker: '你',
        text: '回声贴着耳廓走，像有人在身后叫你。',
      },
    ],
    clearScene: [
      {
        speaker: '游商苔婆',
        text: '选完了。无名者会知道。',
      },
    ],
    rewardBlurb: '月灯与星光墨落入手记。',
  },
  {
    id: 6,
    actId: 2,
    title: '无名者',
    summary: '没有名字的东西站在竖井底。',
    goalText: '击败无名者。',
    townScene: [
      {
        speaker: '守夜人灰',
        text: '它没有脸。因为脸被雾吃了。',
      },
    ],
    dungeonIntro: [
      {
        speaker: '你',
        text: '井底没有风，却有呼吸。',
      },
    ],
    clearScene: [
      {
        speaker: '镇长阿洛',
        text: '镇影之幕合上。雾已经爬进门槛了。',
      },
    ],
    rewardBlurb: '第二次炉火加护。',
  },
  {
    id: 7,
    actId: 3,
    title: '铺中雾',
    summary: '雾爬进了铺子。逆炼开始显露闪回。',
    goalText: '完成渊墨回廊一次短途。',
    townScene: [
      {
        speaker: '学徒小苇',
        text: '台面上的药瓶在颤……像有人从里面敲。',
      },
      {
        speaker: '你',
        text: '铺中雾也是地图。我们走进去。',
      },
    ],
    dungeonIntro: [
      {
        speaker: '你',
        text: '货架变成了廊柱。熟悉的气味全错了位。',
      },
    ],
    clearScene: [
      {
        speaker: '炉灵残响',
        text: '契约……要写了……',
      },
    ],
    rewardBlurb: '凤烬灵药的热度停在掌心。',
  },
  {
    id: 8,
    actId: 3,
    title: '契约墨水',
    summary: '互斥③：还忆或封缄。',
    goalText: '写下定契约墨，并取得梦丝钥。',
    townScene: [
      {
        speaker: '你',
        text: '墨干之后不能重写。',
      },
      {
        speaker: '炉灵残响',
        text: '师父也曾站在这里……',
      },
    ],
    dungeonIntro: [
      {
        speaker: '你',
        text: '笔尖一顿，整条回廊都侧耳。',
      },
    ],
    clearScene: [
      {
        speaker: '镇长阿洛',
        text: '门在响。影子在等。',
      },
    ],
    rewardBlurb: '梦丝钥冰凉。',
  },
  {
    id: 9,
    actId: 3,
    title: '师父之影',
    summary: '炉心门后，师父的影子等你。',
    goalText: '击败师父之影。',
    townScene: [
      {
        speaker: '学徒小苇',
        text: '您会回来的，对不对？',
      },
      {
        speaker: '你',
        text: '炉火还在。我带着药香进去。',
      },
    ],
    dungeonIntro: [
      {
        speaker: '师父之影',
        text: '……药香……还认得……',
      },
    ],
    clearScene: [
      {
        speaker: '镇长阿洛',
        text: '雾退了一步。镇子醒来。',
      },
      {
        speaker: '炉灵残响',
        text: '炉心……还在跳……以后……还有更深……',
      },
      {
        speaker: '你',
        text: '那就先守住这一炉火。',
      },
    ],
    rewardBlurb: '双结局收束；尾声指向炉心（V2 钩子）。',
  },
];
