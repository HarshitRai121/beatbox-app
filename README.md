# Modular Beatbox

A simple, browser-based drum machine application built with vanilla JavaScript, HTML, and Tailwind CSS. This beatbox allows users to create rhythmic patterns using a 16-step sequencer, play drum sounds in real-time with drum pads, and mix their sounds using volume, panning, and EQ controls.

![beatbox-app Preview 1](./images/pic1.png)

![beatbox-app Preview 2](./images/pic2.png)

![beatbox-app Preview 2](./images/pic3.png)

## ✨ Features

* **16-Step Sequencer:** Program your own drum patterns by clicking on the sequencer grid.
* **Interactive Drum Pads:** Tap on the drum pads to play sounds instantly.
* **Keyboard Shortcuts:** Trigger drum sounds with dedicated keyboard keys for a faster workflow (k, s, h, c, t, y).
* **Mixer Controls:** Adjust the volume, pan, and equalizer settings for each individual sound.
* **Save and Load:** Store your created patterns and mixer settings in your browser's local storage to use later.
* **Responsive Design:** The interface is optimized for both desktop and mobile devices.
* **Sound Selection:** Choose from a variety of pre-loaded drum sounds or import your own custom samples (future enhancement).


## 🚀 How to Use

* **Play/Stop:** Click the Play button to start the sequencer and the Stop button to halt the playback.
* **Program a Beat:** Click on the squares in the sequencer grid to toggle a sound on or off for that step. The blue column indicates the currently playing step.
* **Real-Time Play:** Use the large drum pads or press the corresponding keyboard keys to play sounds instantly.
* **Adjust the Mix:** Use the sliders in the Mixer & EQ section to change the volume, stereo position (pan), and tone (low, mid, high EQ) of each sound.
* **Manage Patterns:**
    * **Save:** Click the Save button to store your current pattern and mixer settings.
    * **Load:** Click the Load button to retrieve the last saved pattern and settings.
    * **Clear:** Click the Clear button to reset the entire sequencer and all mixer settings.


## 💻 Technologies Used

* **HTML5:** For the page structure and layout.
* **Tailwind CSS:** A utility-first CSS framework for a responsive and modern design.
* **JavaScript (ES6+):** The core logic for the sequencer, audio synthesis, and UI interactions.
* **Web Audio API:** Used for generating and manipulating all the sounds in the application, including dynamic mixing and effects.


## 📂 File Structure

The project consists of the following files:

```
├── index.html       # The main page structure.
├── styles.css       # Custom CSS for UI elements (or styles.css.js for Tailwind).
├── app.js           # The core JavaScript logic for the application.
└── images/          # Directory for screenshot of application
    └── pic1.png
    └── pic2.png
    └── pic3.png
└── README.md
```

## **Future Enhancements:**

* **Sound Library:** Expand the library of built-in drum sounds.
* **Custom Sample Import:** Allow users to upload their own custom WAV files.
* **Effect Processing:** Add more advanced audio effects like reverb, delay, and distortion.
* **Pattern Export/Import:** Implement functionality to export and import patterns for sharing.
* **MIDI Support:** Integrate MIDI input for external controllers.