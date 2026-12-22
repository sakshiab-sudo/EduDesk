// Shortcut: $("timer") means document.getElementById("timer")
function $(id) {
    return document.getElementById(id);
}

// Save and load text in the browser
function save(name, value) {
    localStorage.setItem("ed-" + name, value);
}
function load(name, defaultValue = "") {
    return localStorage.getItem("ed-" + name) ?? defaultValue;
}

// A date as text, for example "2026-12-21"
function dayKey(date = new Date()) {
    return date.toLocaleDateString("en-CA");
}

// ---------- Image ----------
function showImage(address) {
    $("preview").src = address;
    $("preview").hidden = false;
    $("hint").hidden = true;
}
if (load("image")) showImage(load("image"));

$("imageInput").onchange = function () {
    const file = $("imageInput").files[0];
    if (!file) return;
    const img = new Image();
    img.onload = function () {
        // make large photos smaller (500px) so they fit in browser storage
        const scale = Math.min(1, 500 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        const small = canvas.toDataURL("image/webp", 0.85); // picture as text
        showImage(small);
        save("image", small);
    };
    img.src = URL.createObjectURL(file);
};

// ---------- Tasks ----------
// Each task is saved on its own line: "1" = done or "0" = not done, then the text
let tasks = [];
if (load("day") === dayKey()) {
    for (const line of load("tasks").split("\n")) {
        if (line) tasks.push({ done: line[0] === "1", text: line.slice(1) });
    }
}
let doneDays = load("doneDays").split(","); // days when every task was ticked

function allDone() {
    return tasks.length > 0 && tasks.every(task => task.done);
}

function updateTasks() {
    save("day", dayKey());
    save("tasks", tasks.map(task => (task.done ? "1" : "0") + task.text).join("\n"));

    // add or remove today from the streak list
    doneDays = doneDays.filter(day => day !== dayKey());
    if (allDone()) doneDays.push(dayKey());
    save("doneDays", doneDays.join(",")); // saved as "date,date,date"

    // draw the list again
    $("taskList").innerHTML = "";
    tasks.forEach(function (task, index) {
        const li = document.createElement("li");
        li.innerHTML = '<input type="checkbox"><span></span><button aria-label="Delete task">×</button>';
        const box = li.querySelector("input");
        box.checked = task.done;
        li.querySelector("span").textContent = task.text;

        box.onchange = function () {
            task.done = box.checked;
            updateTasks();
            if (box.checked && allDone()) {
                setTimeout(() => alert("Congrats! You finished all tasks for today."), 100);
            }
        };
        li.querySelector("button").onclick = function () {
            tasks.splice(index, 1); // remove this one task
            updateTasks();
        };
        $("taskList").append(li);
    });
}

$("taskForm").onsubmit = function (event) {
    event.preventDefault(); // stop the page from reloading
    const text = $("TODO").value.trim();
    if (!text) return;
    tasks.push({ text: text, done: false });
    $("TODO").value = "";
    updateTasks();
};
updateTasks();

// ---------- Timer ----------
let startedAt = Number(load("startedAt")); // 0 = stopped; keeps counting after a refresh

// milliseconds studied on one day
function studied(day) {
    return Number(load("studied-" + day));
}
function studiedTime() {
    let total = studied(dayKey());
    if (startedAt && dayKey(new Date(startedAt)) === dayKey()) total += Date.now() - startedAt;
    return total;
}
function stopTimer() {
    if (!startedAt) return;
    const day = dayKey(new Date(startedAt));
    save("studied-" + day, studied(day) + Date.now() - startedAt);
    startedAt = 0;
    save("startedAt", 0);
}

function twoDigits(number) {
    return String(number).padStart(2, "0");
}

function drawClock() {
    const total = Math.floor(studiedTime() / 1000);
    const hours = Math.floor(total / 3600);
    const mins = Math.floor(total / 60) % 60;
    const secs = total % 60;
    $("clock").textContent = twoDigits(hours) + ":" + twoDigits(mins) + ":" + twoDigits(secs);
    $("startStop").textContent = startedAt ? "Stop" : "Start";
}

$("startStop").onclick = function () {
    if (startedAt) {
        stopTimer();
    } else {
        startedAt = Date.now();
        save("startedAt", startedAt);
    }
    drawClock();
};

$("reset").onclick = function () {
    stopTimer();
    save("studied-" + dayKey(), 0);
    drawClock();
};

$("timer").onclick = function () {
    drawClock();
    $("timerBox").showModal();
};
setInterval(drawClock, 500);

// ---------- Streak ----------
$("streak").onclick = function () {
    // show this week, Monday to Sunday
    const date = new Date();
    date.setDate(date.getDate() - (date.getDay() + 6) % 7); // go back to Monday
    $("week").innerHTML = "";
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach(function (name) {
        const cell = document.createElement("div");
        cell.textContent = name;
        if (doneDays.includes(dayKey(date))) {
            cell.textContent = name + " ✓";
            cell.className = "done";
        }
        $("week").append(cell);
        date.setDate(date.getDate() + 1);
    });

    // count finished days backwards
    const back = new Date();
    if (!doneDays.includes(dayKey())) back.setDate(back.getDate() - 1); // today is not over yet
    let count = 0;
    while (doneDays.includes(dayKey(back))) {
        count++;
        back.setDate(back.getDate() - 1);
    }
    $("streakCount").textContent = "Current streak: " + count + (count === 1 ? " day" : " days");
    $("streakBox").showModal();
};

// ---------- Resources ----------
// Files are too big for localStorage, so they go in IndexedDB (the browser's file storage)
let db;
const request = indexedDB.open("edudesk", 1);
request.onupgradeneeded = function () {
    request.result.createObjectStore("res", { autoIncrement: true }); // runs the first time only
};
request.onsuccess = function () {
    db = request.result;
    showResources();
};

function resourceStore() {
    return db.transaction("res", "readwrite").objectStore("res");
}

// read the saved resources one by one
function showResources() {
    const reading = resourceStore().openCursor();
    reading.onsuccess = function () {
        const cursor = reading.result;
        if (!cursor) return; // no more left
        addCard(cursor.key, cursor.value);
        cursor.continue();
    };
}

function addResource(item) {
    const adding = resourceStore().add(item);
    adding.onsuccess = function () {
        addCard(adding.result, item); // adding.result is the new item's number
    };
}

// Make the carpet big enough for every card, so no card hangs outside it
function growCarpet() {
    let right = 0;
    let bottom = 0;
    for (const card of document.querySelectorAll(".card")) {
        const box = card.getBoundingClientRect();
        right = Math.max(right, box.right + scrollX);
        bottom = Math.max(bottom, box.bottom + scrollY);
    }
    const main = document.querySelector(".main");
    const top = main.getBoundingClientRect().top + scrollY;
    main.style.minHeight = Math.max(innerHeight - 80, bottom + 90 - top) + "px"; // 90 = room for the taskbar
    document.body.style.minWidth = right + 52 + "px"; // 30 carpet padding + 22 wood border
}
window.addEventListener("resize", growCarpet);

let topCard = 1; // the card that was moved last sits on top

function addCard(key, item) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = '<span></span><div><a target="_blank">Open full</a><button>Remove</button></div>';
    const name = card.querySelector("span");
    const link = card.querySelector("a");
    let view;

    if (item.videoId) {
        name.textContent = "YouTube video";
        link.href = "https://www.youtube.com/watch?v=" + item.videoId;
        if (location.protocol === "file:") {
            // YouTube will not play inside a page opened as a file, so show its picture
            name.textContent = "▶ YouTube video (click to watch)";
            view = document.createElement("a");
            view.href = link.href;
            view.target = "_blank";
            view.innerHTML = '<img alt="Watch on YouTube">';
            view.firstChild.src = "https://img.youtube.com/vi/" + item.videoId + "/hqdefault.jpg";
        } else {
            view = document.createElement("iframe");
            view.src = "https://www.youtube.com/embed/" + item.videoId;
            view.referrerPolicy = "strict-origin-when-cross-origin";
            view.allow = "encrypted-media; picture-in-picture; fullscreen";
        }
    } else {
        const type = item.file.type;
        name.textContent = item.file.name;
        link.href = URL.createObjectURL(item.file);

        if (/^image\/(png|jpe?g|gif|webp)/.test(type)) view = document.createElement("img");
        else if (type.startsWith("video/")) view = document.createElement("video");
        else if (type.startsWith("audio/")) view = document.createElement("audio");
        else if (type === "application/pdf") view = document.createElement("iframe");
        else view = document.createElement("p");

        if (view.tagName === "P") {
            view.textContent = "No preview. Download the file to read it.";
            link.textContent = "Download";
            link.download = item.file.name;
        } else {
            view.src = link.href;
            view.controls = true; // play buttons for video and audio
        }
    }

    view.className = "view";
    view.title = name.textContent;
    name.title = name.textContent;
    name.after(view);

    card.querySelector("button").onclick = function () {
        resourceStore().delete(key);
        localStorage.removeItem("ed-size-" + key);
        localStorage.removeItem("ed-pos-" + key);
        card.remove();
        growCarpet();
    };

    // restore the size, and save it after you drag the corner
    const size = load("size-" + key).split(","); // saved as "width,height"
    card.style.width = size[0];
    card.style.height = size[1] || "";
    card.onmouseup = function () {
        if (card.isConnected) save("size-" + key, card.style.width + "," + card.style.height);
        growCarpet();
    };

    // move the card by dragging its title
    const place = load("pos-" + key, "0px,0px").split(","); // saved as "left,top"
    card.style.left = place[0];
    card.style.top = place[1];
    name.title = "Drag to move";
    name.onpointerdown = function (event) {
        const startX = event.clientX - parseInt(card.style.left);
        const startY = event.clientY - parseInt(card.style.top);
        name.setPointerCapture(event.pointerId); // keep following the mouse, even over a video
        card.style.zIndex = ++topCard; // bring this card to the front

        name.onpointermove = function (move) {
            card.style.left = move.clientX - startX + "px";
            card.style.top = move.clientY - startY + "px";

            // do not let the card leave the left or top of the page
            const box = card.getBoundingClientRect();
            if (box.left < 0) card.style.left = parseInt(card.style.left) - box.left + "px";
            if (box.top + scrollY < 0) card.style.top = parseInt(card.style.top) - (box.top + scrollY) + "px";
            growCarpet();
        };
        name.onpointerup = function () {
            name.onpointermove = null;
            save("pos-" + key, card.style.left + "," + card.style.top);
        };
    };

    $("cards").append(card);
    growCarpet();
}

$("addButton").onclick = function () {
    $("resourceBox").showModal();
};

$("fileInput").onchange = function () {
    for (const file of $("fileInput").files) addResource({ file: file });
    $("fileInput").value = "";
    $("resourceBox").close();
};

$("linkForm").onsubmit = function (event) {
    event.preventDefault();
    const url = new URL($("link").value);
    // the video id is either "?v=..." or the last part of the address
    const videoId = url.searchParams.get("v") || url.pathname.split("/").pop();
    if (!url.hostname.includes("youtu") || videoId.length !== 11) {
        alert("Please paste a valid YouTube link.");
        return;
    }
    addResource({ videoId: videoId });
    $("link").value = "";
    $("resourceBox").close();
};

// ---------- Away reminder ----------
let lastSeen = Date.now();
let reminded = false;
$("remind").value = load("remind", 15);

$("remind").onchange = function () {
    const value = Math.max(1, Math.round($("remind").value) || 15);
    $("remind").value = value;
    save("remind", value);
};

function checkAway() {
    // watching a video counts as being here
    const playing = [...document.querySelectorAll("video, audio")].some(media => !media.paused);
    const inFrame = document.activeElement.tagName === "IFRAME";
    if (!document.hidden && document.hasFocus() && (playing || inFrame)) lastSeen = Date.now();

    const limit = Number(load("remind", 15));
    if (!reminded && Date.now() - lastSeen >= limit * 60000) {
        reminded = true;
        const message = "You've been away for " + limit + " minute(s). Time to get back to studying!";
        $("awayText").textContent = message;
        if (!$("awayBox").open) $("awayBox").showModal();
        if (window.Notification && Notification.permission === "granted") new Notification("EduDesk", { body: message });
    }
}

function activity() {
    checkAway(); // check first, so you still see the pop-up after a long break
    lastSeen = Date.now();
    reminded = false;
}
["mousemove", "mousedown", "keydown", "scroll", "touchstart"].forEach(function (type) {
    window.addEventListener(type, activity);
});
setInterval(checkAway, 5000);
document.addEventListener("visibilitychange", checkAway);

// browsers only allow asking for notification permission after a click
document.addEventListener("click", function () {
    if (window.Notification && Notification.permission === "default") Notification.requestPermission();
}, { once: true });

// ---------- Night mode ----------
function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $("theme").checked = theme === "dark";
    save("theme", theme);
}
$("theme").onchange = function () {
    setTheme($("theme").checked ? "dark" : "light");
};
setTheme(load("theme", "light"));

// ---------- Dictionary (Free Dictionary API, no key needed) ----------
$("dictionary").onclick = function () {
    $("wordBox").showModal();
};

$("wordForm").onsubmit = async function (event) {
    event.preventDefault();
    const word = $("word").value.trim();
    if (!word) return;
    $("meaning").textContent = "Searching...";

    try {
        // ask the API, then wait for its reply
        const response = await fetch("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(word));
        if (response.status === 404) {
            $("meaning").textContent = "Word not found. Check the spelling.";
            return;
        }
        if (!response.ok) throw new Error("API problem");

        const data = await response.json(); // turns the reply into a JavaScript object
        let text = "";
        for (const meaning of data[0].meanings) {
            text += meaning.partOfSpeech + ": " + meaning.definitions[0].definition + "\n\n";
        }
        $("meaning").textContent = text;
    } catch (error) {
        $("meaning").textContent = "Couldn't load. Check your internet and try again.";
    }
};
