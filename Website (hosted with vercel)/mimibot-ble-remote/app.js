// Exact UUIDs and device name from Mimibot!~ ESP32 firmware!~
const SERVICE_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914b";
const CHARACTERISTIC_UUID = "beb5483e-36e1-4688-b7f5-ea07361b26a8";
const DEVICE_NAME = "Mimibot!~";

let bleDevice = null;
let bleCharacteristic = null;
let isWriting = false;
let pendingCommand = null;

const record = [];

const connectBtn = document.getElementById("connect-btn");
const disconnectBtn = document.getElementById("disconnect-btn");
const statusBadge = document.getElementById("status-badge");
const statusText = document.getElementById("status-text");
const lastCommandEl = document.getElementById("last-command");
const holdModeCheckbox = document.getElementById("hold-mode");
const recordModeButton = document.getElementById("record-mode");
const reverseButton = document.getElementById("reverse-btn");
const bleWarning = document.getElementById("ble-warning");
const dpadButtons = document.querySelectorAll(".dpad-btn");

if (!navigator.bluetooth) {
  bleWarning.classList.remove("hidden");
  connectBtn.disabled = true;
  connectBtn.style.opacity = "0.6";
}

const commandLogs = {
  Forward: "Mi! Kyu! (Going Forward!~)",
  Reverse: "Mi! KyuKyu! (Going Backward!~)",
  Left: "Mi! Mimi! (Turning Left!~)",
  Right: "Kyu! Mi! (Turning Right!~)",
  Stop: "Mi! Mi! (Stopping!~)"
};

function updateConnectionUI(connected) {
  if (connected) {
    statusBadge.classList.remove("disconnected");
    statusBadge.classList.add("connected");
    statusText.textContent = "Kyu! Kyu!~ (Connected!)";
    connectBtn.classList.add("hidden");
    disconnectBtn.classList.remove("hidden");
    lastCommandEl.textContent = "Kyu! Mimi! (Awaiting Commands!)";
  } else {
    statusBadge.classList.remove("connected");
    statusBadge.classList.add("disconnected");
    statusText.textContent = "Mi! Mikyu! (Disconnected)";
    connectBtn.classList.remove("hidden");
    disconnectBtn.classList.add("hidden");
    lastCommandEl.textContent = "Mi! Kyukyu! (Disconnect complete!)";
  }
}

async function connectBLE() {
  try {
    lastCommandEl.textContent = "Mii!~ (Scanning!~)";
    bleDevice = await navigator.bluetooth.requestDevice({
      filters: [
        { name: DEVICE_NAME },
        { services: [SERVICE_UUID] }
      ],
      optionalServices: [SERVICE_UUID]
    });

    bleDevice.addEventListener("gattserverdisconnected", onDisconnected);

    lastCommandEl.textContent = "Mii! Mii... (Connecting to GATT server...)";
    const server = await bleDevice.gatt.connect();
    const service = await server.getPrimaryService(SERVICE_UUID);
    bleCharacteristic = await service.getCharacteristic(CHARACTERISTIC_UUID);

    updateConnectionUI(true);
  } catch (error) {
    console.error("BLE Connection Error:", error);
    lastCommandEl.textContent = error.name === "NotFoundError" 
      ? "KYUUUUUUU! (Scan cancelled)" 
      : `Mimi (Error): ${error.message}`;
  }
}

function disconnectBLE() {
  if (bleDevice && bleDevice.gatt.connected) {
    bleDevice.gatt.disconnect();
  }
  onDisconnected();
}

function onDisconnected() {
  bleCharacteristic = null;
  updateConnectionUI(false);
}

async function sendCommand(command) {
  lastCommandEl.textContent = commandLogs[command] || command;

  if (!bleCharacteristic) {
    return;
  }

  if (isWriting) {
    pendingCommand = command;
    return;
  }

  isWriting = true;
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(command);
    if (bleCharacteristic.writeValueWithoutResponse) {
      await bleCharacteristic.writeValueWithoutResponse(data);
    } else {
      await bleCharacteristic.writeValue(data);
    }
  } catch (error) {
    console.error("Write failed:", error);
    lastCommandEl.textContent = "Mikyu! Kyukyu! Mi! (Send failed (check connection))";
  } finally {
    isWriting = false;
    if (pendingCommand !== null) {
      const next = pendingCommand;
      pendingCommand = null;
      sendCommand(next);
    }
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function resetRecord() {
  for (const e of [...record].reverse()) {
    if (e.value <= 0 || e.key === "Stop") continue;

    if (e.key === "Forward") {
      await sendCommand("Reverse");
    } else if (e.key === "Reverse") {
      await sendCommand("Forward");
    } else if (e.key === "Left") {
      await sendCommand("Right");
    } else if (e.key === "Right") {
      await sendCommand("Left");
    }

    await sleep(e.value);
  }

  await sendCommand("Stop");
  record.length = 0;
  lastCommandEl.textContent = "Mi! Kyu! (Origin set!)";
}


dpadButtons.forEach((btn) => {
  const cmd = btn.dataset.cmd;

  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    btn.classList.add("active");
    if (navigator.vibrate) navigator.vibrate(25);
    const lastEntry = record[record.length - 1];
    if (lastEntry && lastEntry.value < 0) {
      record[record.length - 1].value = performance.now() + record[record.length - 1].value;
    }
    sendCommand(cmd);
    record.push({ key: cmd, value: -performance.now() });
  });

  const releaseHandler = (e) => {
    if (!btn.classList.contains("active")) return;
    btn.classList.remove("active");
    if (holdModeCheckbox.checked && cmd !== "Stop") {
      record[record.length - 1].value = performance.now() + record[record.length - 1].value;
      sendCommand("Stop");
    }
  };

  btn.addEventListener("pointerup", releaseHandler);
  btn.addEventListener("pointerleave", releaseHandler);
  btn.addEventListener("pointercancel", releaseHandler);
});

recordModeButton.addEventListener("click", () => {
  record.length = 0;
  lastCommandEl.textContent = "Mi! Kyu! (Origin set!)";
});

reverseButton.addEventListener("click", () => {
  if (record.length === 0) {
    lastCommandEl.textContent = "Mi! MiMiKyu! (No commands to reverse!)";
    return;
  }
    const lastEntry = record[record.length - 1];
    if (lastEntry && lastEntry.value < 0) {
      record[record.length - 1].value = performance.now() + record[record.length - 1].value;
    }
  resetRecord();
  lastCommandEl.textContent = "Kyu! Mi! (Reversing!)";
});

const keyMap = {
  ArrowUp: "Forward",
  w: "Forward",
  W: "Forward",
  ArrowDown: "Reverse",
  s: "Reverse",
  S: "Reverse",
  ArrowLeft: "Left",
  a: "Left",
  A: "Left",
  ArrowRight: "Right",
  d: "Right",
  D: "Right",
  " ": "Stop"
};

const activeKeys = new Set();

window.addEventListener("keydown", (e) => {
  const cmd = keyMap[e.key];
  if (!cmd || activeKeys.has(e.key)) return;
  e.preventDefault();
  activeKeys.add(e.key);

  const btn = document.querySelector(`.dpad-btn[data-cmd="${cmd}"]`);
  if (btn) btn.classList.add("active");
  const lastEntry = record[record.length - 1];
  if (lastEntry && lastEntry.value < 0) {
    lastEntry.value = performance.now() + lastEntry.value;
  }
  sendCommand(cmd);
  record.push({ key: cmd, value: -performance.now() });
});

window.addEventListener("keyup", (e) => {
  const cmd = keyMap[e.key];
  if (!cmd) return;
  activeKeys.delete(e.key);

  const btn = document.querySelector(`.dpad-btn[data-cmd="${cmd}"]`);
  if (btn) btn.classList.remove("active");

  if (holdModeCheckbox.checked && cmd !== "Stop" && activeKeys.size === 0) {
    const lastEntry = record[record.length - 1];
    if (lastEntry && lastEntry.value < 0) {
      lastEntry.value = performance.now() + lastEntry.value;
    }
    sendCommand("Stop");
  }
});

connectBtn.addEventListener("click", connectBLE);
disconnectBtn.addEventListener("click", disconnectBLE);
