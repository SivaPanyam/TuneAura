const songs = {
  Happy: {
    title: "Happy Vibes",
    cover: "/assets/music/Happy/Happy.jpg",
    folder: "/assets/music/Happy",
    songs: [
      "Happy1.mp3",
      "Happy2.mp3",
      "Happy3.mp3",
      "Happy4.mp3",
      "Happy5.mp3",
    ],
  },

  Sad: {
    title: "Sad & Soft",
    cover: "/assets/music/Sad/Sad.jpg",
    folder: "/assets/music/Sad",
    songs: [
      "Sad1.mp3",
      "Sad2.mp3",
      "Sad3.mp3",
      "Sad4.mp3",
      "Sad5.mp3",
    ],
  },

  Angry: {
    title: "Angry Mode",
    cover: "/assets/music/Angry/Angry.jpg",
    folder: "/assets/music/Angry",
    songs: [
      "Angry1.mp3",
      "Angry2.mp3",
      "Angry3.mp3",
      "Angry4.mp3",
      "Angry5.mp3",
    ],
  },

  Disgust: {
    title: "Disgust Mood",
    cover: "/assets/music/Disgust/Disgust.jpg",
    folder: "/assets/music/Disgust",
    songs: [
      "Disgust1.mp3",
      "Disgust2.mp3",
      "Disgust3.mp3",
      "Disgust4.mp3",
      "Disgust5.mp3",
    ],
  },

  Fear: {
    title: "Fear Zone",
    cover: "/assets/music/Fear/Fear.jpg",
    folder: "/assets/music/Fear",
    songs: [
      "Fear1.mp3",
      "Fear2.mp3",
      "Fear3.mp3",
      "Fear4.mp3",
      "Fear5.mp3",
    ],
  },

  Neutral: {
    title: "Neutral Mode",
    cover: "/assets/music/Neutral/Neutral.jpg",
    folder: "/assets/music/Neutral",
    songs: [
      "Neutral1.mp3",
      "Neutral2.mp3",
      "Neutral3.mp3",
      "Neutral4.mp3",
      "Neutral5.mp3",
    ],
  },

  Surprise: {
    title: "Surprise Mood",
    cover: "/assets/music/Surprise/Surprise.jpg",
    folder: "/assets/music/Surprise",
    songs: [
      "Surprise1.mp3",
      "Surprise2.mp3",
      "Surprise3.mp3",
      "Surprise4.mp3",
      "Surprise5.mp3",
    ],
  },
};

/* ------------------------------
   🔥 BUILD A UNIVERSAL SONG LIST 
------------------------------ */

export const ALL_SONGS = Object.entries(songs).flatMap(([mood, data]) =>
  data.songs.map((file) => ({
    name: file.replace(".mp3", ""),
    mood,
    path: `${data.folder}/${file}`,
  }))
);

export default songs;
