// UTILS MODULE
// Function to display a notification message to the user.
function showInfoMessage(message, type = 'info') {
    const messageBox = document.getElementById('message-box');
    const messageText = document.getElementById('message-text');

    messageText.textContent = message;
    messageBox.classList.add('show');
    
    setTimeout(() => {
        messageBox.classList.remove('show');
    }, 3000);
}

// AUDIO MODULE
// Defines the sound data with their properties.
const soundData = [
    { id: 'kick', label: 'Kick', pattern: [], volume: 0.7, eq: { low: 1.0, mid: 0.0, high: -10.0 }, pan: 0 },
    { id: 'snare', label: 'Snare', pattern: [], volume: 1.0, eq: { low: -10.0, mid: 1.0, high: 2.0 }, pan: 0 },
    { id: 'hihat', label: 'Hi-Hat', pattern: [], volume: 0.8, eq: { low: -10.0, mid: -10.0, high: 2.0 }, pan: 0.3 },
    { id: 'clap', label: 'Clap', pattern: [], volume: 0.9, eq: { low: -5.0, mid: 2.0, high: 0.0 }, pan: -0.3 },
    { id: 'tom', label: 'Tom', pattern: [], volume: 0.6, eq: { low: 2.0, mid: 0.0, high: -10.0 }, pan: -0.2 },
    { id: 'cymbal', label: 'Cymbal', pattern: [], volume: 0.7, eq: { low: -10.0, mid: 0.0, high: 5.0 }, pan: 0.2 }
];

// Number of steps in the sequencer pattern.
const numSteps = 16;
// Initialize patterns with false values.
soundData.forEach(sound => {
    sound.pattern = Array(numSteps).fill(false);
});

let audioContext;
let masterGainNode;

// Initializes the Web Audio API context and master gain node.
function initializeAudio(masterVolume) {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        masterGainNode = audioContext.createGain();
        masterGainNode.gain.setValueAtTime(parseFloat(masterVolume), audioContext.currentTime);
        masterGainNode.connect(audioContext.destination);
    } catch (e) {
        throw new Error('Web Audio API is not supported in this browser.');
    }
}

// Updates the master volume level.
function updateMasterVolume(volume) {
    if (masterGainNode) {
        masterGainNode.gain.setValueAtTime(parseFloat(volume), audioContext.currentTime);
    }
}

// Plays a sound based on its ID.
function playSound(soundId) {
    if (!audioContext) {
        throw new Error('Audio context not initialized.');
    }
    
    const sound = soundData.find(s => s.id === soundId);
    if (!sound) {
        throw new Error('Sound not found.');
    }

    // Create and connect audio nodes for mixing and effects.
    const gainNode = audioContext.createGain();
    gainNode.gain.setValueAtTime(sound.volume, audioContext.currentTime);
    
    const pannerNode = audioContext.createStereoPanner();
    pannerNode.pan.setValueAtTime(sound.pan, audioContext.currentTime);

    const lowFilter = audioContext.createBiquadFilter();
    lowFilter.type = 'lowshelf';
    lowFilter.frequency.setValueAtTime(100, audioContext.currentTime);
    lowFilter.gain.setValueAtTime(sound.eq.low, audioContext.currentTime);

    const midFilter = audioContext.createBiquadFilter();
    midFilter.type = 'peaking';
    midFilter.frequency.setValueAtTime(1000, audioContext.currentTime);
    midFilter.gain.setValueAtTime(sound.eq.mid, audioContext.currentTime);
    midFilter.Q.setValueAtTime(1, audioContext.currentTime);

    const highFilter = audioContext.createBiquadFilter();
    highFilter.type = 'highshelf';
    highFilter.frequency.setValueAtTime(4000, audioContext.currentTime);
    highFilter.gain.setValueAtTime(sound.eq.high, audioContext.currentTime);

    let source;
    
    // Generates the sound based on the sound ID.
    switch (sound.id) {
        case 'kick':
            source = audioContext.createOscillator();
            source.type = 'sine';
            source.frequency.setValueAtTime(150, audioContext.currentTime);
            source.frequency.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            source.start();
            source.stop(audioContext.currentTime + 0.5);
            gainNode.gain.setValueAtTime(0.0, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(sound.volume, audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.5);
            break;
        case 'snare':
            const noise = audioContext.createBufferSource();
            const bufferSize = audioContext.sampleRate * 0.5;
            const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
            const output = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                output[i] = Math.random() * 2 - 1;
            }
            noise.buffer = buffer;
            
            const snareOscillator = audioContext.createOscillator();
            snareOscillator.type = 'triangle';
            snareOscillator.frequency.setValueAtTime(200, audioContext.currentTime);
            snareOscillator.frequency.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            
            const snareGain = audioContext.createGain();
            snareGain.gain.setValueAtTime(0.0, audioContext.currentTime);
            snareGain.gain.linearRampToValueAtTime(1, audioContext.currentTime + 0.01);
            snareGain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.2);
            
            noise.connect(snareGain);
            snareOscillator.connect(snareGain);
            
            source = snareGain;
            
            snareOscillator.start();
            snareOscillator.stop(audioContext.currentTime + 0.2);
            noise.start();
            noise.stop(audioContext.currentTime + 0.2);
            break;
        case 'hihat':
            source = audioContext.createBufferSource();
            const hihatBufferSize = audioContext.sampleRate * 0.2;
            const hihatBuffer = audioContext.createBuffer(1, hihatBufferSize, audioContext.sampleRate);
            const hihatOutput = hihatBuffer.getChannelData(0);
            for (let i = 0; i < hihatBufferSize; i++) {
                hihatOutput[i] = Math.random() * 2 - 1;
            }
            source.buffer = hihatBuffer;
            source.start();
            source.stop(audioContext.currentTime + 0.1);
            gainNode.gain.setValueAtTime(0.0, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(sound.volume, audioContext.currentTime + 0.005);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.1);
            break;
        case 'clap':
            const clapMasterGain = audioContext.createGain();
            
            const clapBufferSize = audioContext.sampleRate * 0.5;
            const clapBuffer = audioContext.createBuffer(1, clapBufferSize, audioContext.sampleRate);
            const clapOutput = clapBuffer.getChannelData(0);
            for (let i = 0; i < clapBufferSize; i++) {
                clapOutput[i] = Math.random() * 2 - 1;
            }
            
            const createBurst = (delay) => {
                const burstSource = audioContext.createBufferSource();
                burstSource.buffer = clapBuffer;
                burstSource.connect(clapMasterGain);
                
                burstSource.start(audioContext.currentTime + delay);
                burstSource.stop(audioContext.currentTime + delay + 0.1);
            };
            
            createBurst(0);
            createBurst(0.05);
            createBurst(0.1);

            gainNode.gain.setValueAtTime(0.0, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(sound.volume, audioContext.currentTime + 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.3);
            
            source = clapMasterGain;
            break;
        case 'tom':
            source = audioContext.createOscillator();
            source.type = 'sine';
            source.frequency.setValueAtTime(100, audioContext.currentTime);
            source.frequency.exponentialRampToValueAtTime(50, audioContext.currentTime + 0.3);
            source.start();
            source.stop(audioContext.currentTime + 0.6);
            gainNode.gain.setValueAtTime(0.0, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(sound.volume, audioContext.currentTime + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.6);
            break;
        case 'cymbal':
            source = audioContext.createBufferSource();
            const cymbalBufferSize = audioContext.sampleRate * 2;
            const cymbalBuffer = audioContext.createBuffer(1, cymbalBufferSize, audioContext.sampleRate);
            const cymbalOutput = cymbalBuffer.getChannelData(0);
            for (let i = 0; i < cymbalBufferSize; i++) {
                cymbalOutput[i] = Math.random() * 2 - 1;
            }
            source.buffer = cymbalBuffer;
            source.start();
            source.stop(audioContext.currentTime + 0.75);
            gainNode.gain.setValueAtTime(0.0, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(sound.volume, audioContext.currentTime + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.75);
            break;
        default:
            return;
    }

    // Connect all the nodes in the signal chain.
    if (source) {
        source.connect(lowFilter);
        lowFilter.connect(midFilter);
        midFilter.connect(highFilter);
        highFilter.connect(gainNode);
        gainNode.connect(pannerNode);
        pannerNode.connect(masterGainNode);
    }
}

// SEQUENCER MODULE
let currentStep = 0;
let intervalId = null;

// Advances the sequencer to the next step and plays sounds.
function playStep() {
    const oldStepCells = document.querySelectorAll(`[data-step-index="${currentStep}"]`);
    oldStepCells.forEach(cell => cell.classList.remove('active-step'));
    
    currentStep = (currentStep + 1) % numSteps;

    const newStepCells = document.querySelectorAll(`[data-step-index="${currentStep}"]`);
    newStepCells.forEach(cell => cell.classList.add('active-step'));

    soundData.forEach(sound => {
        if (sound.pattern[currentStep]) {
            playSound(sound.id);
        }
    });
}

// Starts the sequencer loop.
function startSequencer(bpm) {
    if (intervalId) {
        stopSequencer();
    }
    const interval = (60 / bpm) * 1000 / 4;
    currentStep = -1;
    playStep();
    intervalId = setInterval(playStep, interval);
    document.getElementById('play-stop-text').textContent = 'Playing...';
}

// Stops the sequencer loop.
function stopSequencer() {
    clearInterval(intervalId);
    intervalId = null;
    const oldStepCells = document.querySelectorAll(`[data-step-index="${currentStep}"]`);
    oldStepCells.forEach(cell => cell.classList.remove('active-step'));
    document.getElementById('play-stop-text').textContent = 'Play';
}

// Updates the visual state of the sequencer grid.
function updateSequencerUI() {
    const cells = document.querySelectorAll('.sequencer-cell');
    cells.forEach(cell => {
        const soundIndex = parseInt(cell.dataset.soundIndex);
        const stepIndex = parseInt(cell.dataset.stepIndex);
        cell.classList.toggle('toggled', soundData[soundIndex].pattern[stepIndex]);
    });
}

// Toggles a single cell in the sequencer grid.
function toggleSequencerCell(cell, soundIndex, stepIndex) {
    soundData[soundIndex].pattern[stepIndex] = !soundData[soundIndex].pattern[stepIndex];
    cell.classList.toggle('toggled', soundData[soundIndex].pattern[stepIndex]);
}

// UI MODULE
const drumPads = document.querySelectorAll('.drum-pad');
const playButton = document.getElementById('play-button');
const stopButton = document.getElementById('stop-button');
const bpmInput = document.getElementById('bpm');
const masterVolumeInput = document.getElementById('master-volume');
const sequencerGrid = document.getElementById('sequencer-grid');
const saveButton = document.getElementById('save-button');
const loadButton = document.getElementById('load-button');
const clearButton = document.getElementById('clear-button');
const mixerControls = document.getElementById('mixer-controls');
const mixerSidebar = document.getElementById('mixer-sidebar');
const toggleMixerButton = document.getElementById('toggle-mixer-button');
const closeMixerButton = document.getElementById('close-mixer-button');
const mixerIconGear = document.getElementById('mixer-icon-gear');
const mixerIconClose = document.getElementById('mixer-icon-close');
const controlsSidebar = document.getElementById('controls-sidebar');
const toggleControlsButton = document.getElementById('toggle-controls-button');
const closeControlsButton = document.getElementById('close-controls-button');
const controlsIconPlay = document.getElementById('controls-icon-play');
const controlsIconClose = document.getElementById('controls-icon-close');
const keyMap = {
    'k': 'kick', 's': 'snare', 'h': 'hihat',
    'c': 'clap', 't': 'tom', 'y': 'cymbal'
};

// Main function to set up all UI components.
function setupUI() {
    setupSequencerUI();
    setupMixerUI();
    addEventListeners();
}

// Renders the sequencer grid.
function setupSequencerUI() {
    sequencerGrid.innerHTML = '';
    soundData.forEach((sound, soundIndex) => {
        const soundRowContainer = document.createElement('div');
        soundRowContainer.classList.add('flex', 'flex-col', 'sm:flex-row', 'items-start', 'sm:items-center', 'gap-1', 'bg-slate-800', 'p-2', 'rounded-lg');
        soundRowContainer.dataset.sound = sound.id;

        const label = document.createElement('div');
        label.textContent = sound.label;
        label.classList.add('text-sm', 'font-medium', 'text-indigo-300', 'sm:w-20', 'text-left', 'sm:text-right', 'pr-2', 'pb-1', 'sm:pb-0');
        soundRowContainer.appendChild(label);
        
        const cellsContainer = document.createElement('div');
        cellsContainer.classList.add('grid', 'grid-cols-8', 'sm:grid-cols-16', 'gap-1', 'w-full');
        for (let i = 0; i < numSteps; i++) {
            const cell = document.createElement('button');
            cell.classList.add('sequencer-cell', 'w-full', 'aspect-square', 'rounded-md', 'focus:outline-none', 'focus:ring-2', 'focus:ring-indigo-500');
            cell.dataset.soundIndex = soundIndex;
            cell.dataset.stepIndex = i;
            cell.addEventListener('click', () => {
                toggleSequencerCell(cell, soundIndex, i);
            });
            cellsContainer.appendChild(cell);
        }
        soundRowContainer.appendChild(cellsContainer);
        sequencerGrid.appendChild(soundRowContainer);
    });
    updateSequencerUI();
}

// Renders the mixer controls.
function setupMixerUI() {
    mixerControls.innerHTML = '';
    soundData.forEach((sound, soundIndex) => {
        const mixerCard = document.createElement('div');
        mixerCard.classList.add('flex', 'flex-col', 'items-center', 'justify-center', 'bg-slate-800', 'p-4', 'rounded-xl', 'shadow-lg');
        
        const label = document.createElement('div');
        label.textContent = sound.label;
        label.classList.add('font-bold', 'text-indigo-300', 'mb-2');
        mixerCard.appendChild(label);

        const volumeLabel = document.createElement('label');
        volumeLabel.textContent = 'Vol';
        volumeLabel.classList.add('text-xs', 'text-gray-400');
        mixerCard.appendChild(volumeLabel);
        const volumeSlider = document.createElement('input');
        volumeSlider.type = 'range';
        volumeSlider.min = '0';
        volumeSlider.max = '1';
        volumeSlider.step = '0.05';
        volumeSlider.value = sound.volume;
        volumeSlider.classList.add('eq-slider', 'mb-2');
        volumeSlider.addEventListener('input', (e) => {
            soundData[soundIndex].volume = parseFloat(e.target.value);
        });
        mixerCard.appendChild(volumeSlider);
        
        const panLabel = document.createElement('label');
        panLabel.textContent = 'Pan';
        panLabel.classList.add('text-xs', 'text-gray-400');
        mixerCard.appendChild(panLabel);
        const panSlider = document.createElement('input');
        panSlider.type = 'range';
        panSlider.min = '-1';
        panSlider.max = '1';
        panSlider.step = '0.1';
        panSlider.value = sound.pan;
        panSlider.classList.add('pan-slider', 'mb-2');
        panSlider.addEventListener('input', (e) => {
            soundData[soundIndex].pan = parseFloat(e.target.value);
        });
        mixerCard.appendChild(panSlider);
        
        const eqBands = ['low', 'mid', 'high'];
        const eqFrequencies = ['100Hz', '1000Hz', '4000Hz'];
        eqBands.forEach((band, i) => {
            const eqLabel = document.createElement('label');
            eqLabel.textContent = `${band.charAt(0).toUpperCase() + band.slice(1)} (${eqFrequencies[i]})`;
            eqLabel.classList.add('text-xs', 'text-gray-400');
            mixerCard.appendChild(eqLabel);
            const eqSlider = document.createElement('input');
            eqSlider.type = 'range';
            eqSlider.min = '-10';
            eqSlider.max = '10';
            eqSlider.step = '0.5';
            eqSlider.value = sound.eq[band];
            eqSlider.classList.add('eq-slider', 'mb-2');
            eqSlider.addEventListener('input', (e) => {
                soundData[soundIndex].eq[band] = parseFloat(e.target.value);
            });
            mixerCard.appendChild(eqSlider);
        });

        mixerControls.appendChild(mixerCard);
    });
}

// Updates the values of the mixer sliders to reflect the current sound data.
function updateMixerUI() {
    const mixerCards = mixerControls.children;
    soundData.forEach((sound, soundIndex) => {
        const card = mixerCards[soundIndex];
        if (card) {
            const sliders = card.querySelectorAll('input[type="range"]');
            if (sliders.length >= 5) {
                sliders[0].value = sound.volume;
                sliders[1].value = sound.pan;
                sliders[2].value = sound.eq.low;
                sliders[3].value = sound.eq.mid;
                sliders[4].value = sound.eq.high;
            }
        }
    });
}

// Adds all event listeners for UI interactions.
function addEventListeners() {
    drumPads.forEach(button => {
        button.addEventListener('click', () => {
            const soundId = button.dataset.sound;
            playSound(soundId);
            button.classList.add('active');
            setTimeout(() => {
                button.classList.remove('active');
            }, 100);
        });
    });

    document.addEventListener('keydown', (event) => {
        const key = event.key.toLowerCase();
        const soundId = keyMap[key];

        if (soundId) {
            event.preventDefault();
            playSound(soundId);
            const button = document.querySelector(`[data-sound="${soundId}"]`);
            if (button) {
                button.classList.add('active');
                setTimeout(() => {
                    button.classList.remove('active');
                }, 100);
            }
        }
    });

    playButton.addEventListener('click', () => {
        const bpm = parseInt(bpmInput.value, 10) || 120;
        startSequencer(bpm);
    });

    stopButton.addEventListener('click', () => {
        stopSequencer();
    });

    masterVolumeInput.addEventListener('input', (e) => {
        updateMasterVolume(e.target.value);
    });

    saveButton.addEventListener('click', () => {
        try {
            localStorage.setItem('beatboxPattern', JSON.stringify(soundData));
            localStorage.setItem('masterVolume', masterVolumeInput.value);
            showInfoMessage('Pattern and settings saved!');
        } catch (e) {
            showInfoMessage('Failed to save pattern. Local storage may not be available.', 'error');
        }
    });

    loadButton.addEventListener('click', () => {
        try {
            const savedPattern = localStorage.getItem('beatboxPattern');
            const savedMasterVolume = localStorage.getItem('masterVolume');
            if (savedPattern) {
                const loadedData = JSON.parse(savedPattern);
                loadedData.forEach(loadedSound => {
                    const sound = soundData.find(s => s.id === loadedSound.id);
                    if (sound) {
                        sound.pattern = loadedSound.pattern;
                        sound.volume = loadedSound.volume;
                        sound.eq = loadedSound.eq;
                        sound.pan = loadedSound.pan;
                    }
                });
                if (savedMasterVolume !== null) {
                    masterVolumeInput.value = savedMasterVolume;
                    updateMasterVolume(savedMasterVolume);
                }
                updateSequencerUI();
                updateMixerUI();
                showInfoMessage('Pattern loaded!');
            } else {
                showInfoMessage('No saved pattern found.', 'info');
            }
        } catch (e) {
            showInfoMessage('Failed to load pattern. Data may be corrupted.', 'error');
        }
    });

    clearButton.addEventListener('click', () => {
        stopSequencer();
        soundData.forEach(sound => {
            sound.pattern = Array(numSteps).fill(false);
            sound.volume = 0.7;
            sound.eq = { low: 0, mid: 0, high: 0 };
            sound.pan = 0;
        });
        masterVolumeInput.value = 1;
        updateMasterVolume(1);
        updateSequencerUI();
        updateMixerUI();
        showInfoMessage('Pattern and settings cleared!');
    });
    
    toggleMixerButton.addEventListener('click', () => {
        mixerSidebar.classList.toggle('active');
        mixerIconGear.classList.toggle('hidden');
        mixerIconClose.classList.toggle('hidden');
        controlsSidebar.classList.remove('active');
        controlsIconPlay.classList.remove('hidden');
        controlsIconClose.classList.add('hidden');
    });
    
    closeMixerButton.addEventListener('click', () => {
        mixerSidebar.classList.remove('active');
        mixerIconGear.classList.remove('hidden');
        mixerIconClose.classList.add('hidden');
    });

    toggleControlsButton.addEventListener('click', () => {
        controlsSidebar.classList.toggle('active');
        controlsIconPlay.classList.toggle('hidden');
        controlsIconClose.classList.toggle('hidden');
        mixerSidebar.classList.remove('active');
        mixerIconGear.classList.remove('hidden');
        mixerIconClose.classList.add('hidden');
    });
    
    closeControlsButton.addEventListener('click', () => {
        controlsSidebar.classList.remove('active');
        controlsIconPlay.classList.add('hidden');
        controlsIconClose.classList.remove('hidden');
    });
}

// MAIN FUNCTION
function main() {
    window.onload = function() {
        try {
            const masterVolumeInput = document.getElementById('master-volume');
            initializeAudio(masterVolumeInput.value);
            setupUI();
        } catch (e) {
            showInfoMessage(e.message, 'error');
            console.error(e);
        }
    };
}

main();
