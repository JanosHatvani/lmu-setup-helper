// .json file kiválasztása
let setups = [];
let currentSetup = null;
let visibleSetups = [];

const fileInput = document.getElementById('fileInput');
const fileName = document.getElementById('fileName');

fileInput.addEventListener("change", e => {
    selectedFile = e.target.files[0];

    if (!selectedFile) return;

    fileName.textContent = selectedFile.name; // UI visszajelzés fileName
});


//selectorok betöltése
function defaultInitSelectors() {
    // Betöltött setupok alapján feltöltjük az autó és pálya select-eket
    const carSelect = document.getElementById('carSelector');
    const trackSelect = document.getElementById('trackSelector');

    // Egyedi értékek kigyűjtése + ÜRESEK KISZŰRÉSE
    const cars = [...new Set(
        setups
            .map(s => s.Car)
            .filter(car => car && car.trim() !== "")
    )];

    const tracks = [...new Set(
        setups
            .map(s => s.Track)
            .filter(track => track && track.trim() !== "")
    )];

    cars.forEach(car => {
        const opt = document.createElement("option");
        opt.value = car;
        opt.textContent = car;
        carSelect.appendChild(opt);
    });

    tracks.forEach(track => {
        const opt = document.createElement("option");
        opt.value = track;
        opt.textContent = track;
        trackSelect.appendChild(opt);
    });
}

// UPLOAD, a kiválasztott fájl beolvasása és a setupok táblázat feltöltése
function openUploadButton() {
    if (!selectedFile) {
        alert("Előbb válassz ki egy JSON fájlt!");
        return;
    }

    const reader = new FileReader();

    reader.onload = () => {
        setups = JSON.parse(reader.result);
        visibleSetups = [...setups];

        document.querySelector('.mainpage').style.display = 'none';
        document.querySelector('.setupcartrackselector').style.display = 'flex';
        document.querySelector('.carsetupdisplay').style.display = 'block';

        defaultInitSelectors();
        buildSetupTable(visibleSetups); // ⬅ külön funkcióba kiszervezve
    };

    reader.readAsText(selectedFile);
}

function buildSetupTable(data) {
    let tableContainer = document.getElementById('setupTableContainer');
    tableContainer.innerHTML = "";

    if (data.length === 0) {
    tableContainer.innerHTML = "<p>Nincs találat</p>";
    return;
    }

    let table = document.createElement("table");
    let cols = Object.keys(data[0]);

    //thead létrehozása
    let thead = document.createElement("thead");
    let trHead = document.createElement("tr");

    let thCheckbox = document.createElement("th");
    let selectAll = document.createElement("input");
    selectAll.type = "checkbox";
    selectAll.id = "selectAll";
    thCheckbox.appendChild(selectAll);
    trHead.appendChild(thCheckbox);

    cols.forEach(col => {
        let th = document.createElement("th");
        th.innerText = col;
        trHead.appendChild(th);
    });

    thead.appendChild(trHead);
    table.appendChild(thead);

    //tbody feltöltése
    let tbody = document.createElement("tbody");

    data.forEach(item => {
        let tr = document.createElement("tr");

        let tdCheckbox = document.createElement("td");
        let checkbox = document.createElement("input");
        checkbox.type = "checkbox";

        checkbox.addEventListener("click", e => {
            e.stopPropagation(); // ⬅ MEGÁLLÍTJA A TR CLICKET
        });

        checkbox.addEventListener("change", e => {
            document
                .querySelectorAll('#setupTableContainer tbody input[type="checkbox"]')
                .forEach(cb => {
                    if (cb !== e.target) cb.checked = false;
                });

            selectedRowIndex = e.target.checked
                ? setups.indexOf(item)
                : null;
        });

        tdCheckbox.appendChild(checkbox);
        tr.appendChild(tdCheckbox);

        tr.addEventListener("click", () => {
            const newState = !checkbox.checked;
            checkbox.checked = newState;

            selectedRowIndex = newState
                ? setups.indexOf(item)
                : null;

            document
                .querySelectorAll('#setupTableContainer tbody input[type="checkbox"]')
                .forEach(cb => {
                    if (cb !== checkbox) cb.checked = false;
                });
        });


        Object.values(item).forEach(val => {
            let td = document.createElement("td");
            td.innerText = val;
            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    tableContainer.appendChild(table);
    tableContainer.style.display = 'block';

    selectAll.addEventListener("change", e => {
        tbody.querySelectorAll('input[type="checkbox"]')
             .forEach(cb => cb.checked = e.target.checked);
    });
}


// ui kezelés
function close() {
    let tableContainer = document.getElementById('setupTableContainer');
    tableContainer.style.display = 'none';

    // vissza a fő oldalra
    document.querySelector('.mainpage').style.display = 'flex';
    document.querySelector('.setupcartrackselector').style.display = 'none';
    document.querySelector('.carsetupdisplay').style.display = 'none';
}

function closeSetupEditor() {
    document.getElementById("setupEditor").style.display = "none";
}
document.getElementById("setupEditor").addEventListener("click", e => {
    if (e.target.id === "setupEditor") {
        close();
    }
});

function startpanelButton() {
    document.querySelector('.mainpage').style.display = 'flex';
    document.querySelector('.setupcartrackselector').style.display = 'none';
    document.querySelector('.carsetupdisplay').style.display = 'none';
}

//szerkesztés

let selectedRowIndex = null;

function openSetupEditor() {
    if (selectedRowIndex === null) {
        alert("Válassz ki egy sort a szerkesztéshez!");
        return;
    }

    const editor = document.getElementById("setupEditor");
    const content = document.getElementById("setupEditorContent");
    const setup = setups[selectedRowIndex];

    content.innerHTML = "";

    Object.entries(setup).forEach(([key, value]) => {
        const row = document.createElement("div");
        row.className = "editor-row";

        const label = document.createElement("label");
        label.textContent = key;

        const input = document.createElement("input");
        input.value = value;
        input.dataset.key = key;

        row.appendChild(label);
        row.appendChild(input);
        content.appendChild(row);
    });

    editor.style.display = "flex";
}


function savesetups() {
    if (selectedRowIndex === null) return;

    const inputs = document
        .querySelectorAll("#setupEditorContent input");

    inputs.forEach(input => {
        const key = input.dataset.key;
        setups[selectedRowIndex][key] = input.value;
    });

    buildSetupTable(); // friss táblázat
    alert("Setup módosítva!");
}


//setup letöltése
function downloadsetup() {
    const dataStr = JSON.stringify(setups, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "setups_modified.json";
    a.click();

    URL.revokeObjectURL(a.href);
}
document.getElementById("carSelector")
    .addEventListener("change", applyFilters);

document.getElementById("trackSelector")
    .addEventListener("change", applyFilters);

function applyFilters() {
    const car = document.getElementById("carSelector").value;
    const track = document.getElementById("trackSelector").value;

    visibleSetups = setups.filter(s => {
        const carOk = !car || s.car === car;
        const trackOk = !track || s.track === track;
        return carOk && trackOk;
    });

    selectedRowIndex = null;
    buildSetupTable(visibleSetups);
}
