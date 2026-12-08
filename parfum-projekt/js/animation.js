
// valtozok

const blurryBg = document.querySelector(".blury-bg");

const menu = document.querySelector(".menu");
const fragranceFamilies = document.querySelector(".fragrance-families");
const ffOpen = document.querySelector(".ff-open");
const ffClose = document.querySelector(".ff-close");

const contacts = document.querySelector(".contacts");
const account = document.querySelector(".account");

var opened = "";

// MENU

function openMenu() {
    menu.classList.add("show");
    fragranceFamilies.classList.add("show");
    account.classList.add("show");
    contacts.classList.add("show");
    blurryBg.classList.add("show");
}

function closeMenu() {
    var wasOpened = opened !== "";

    closeOpened();

    contacts.classList.remove("full-show");
    account.classList.remove("full-show");

    ffOpen.classList.remove("d-none");
    ffClose.classList.add("d-none");

    if (wasOpened) {
        setTimeout(() => {
            fragranceFamilies.classList.remove("show");
            contacts.classList.remove("show");
            account.classList.remove("show");
            menu.classList.remove("show");
            blurryBg.classList.remove("show");
        }, 600);
    } else {
        fragranceFamilies.classList.remove("show");
        contacts.classList.remove("show");
        account.classList.remove("show");
        menu.classList.remove("show");
        blurryBg.classList.remove("show");
    }

    opened = "";
}

// FRAGRANCE FAMILIES (ff)

function openFF() {
    if (opened !== "" && opened !== "ff") {
        closeOpened();
        setTimeout(openFF, 600);
        return;
    }

    fragranceFamilies.classList.add("full-show");
    ffOpen.classList.add("d-none");
    ffClose.classList.remove("d-none");

    blurryBg.classList.add("show");
    opened = "ff";
}

function closeFF() {
    fragranceFamilies.classList.remove("full-show");
    ffOpen.classList.remove("d-none");
    ffClose.classList.add("d-none");

    if (opened === "ff") opened = "";
}

// CONTACTS

function openContacts() {
    if (opened !== "" && opened !== "contacts") {
        closeOpened();
        setTimeout(openContacts, 600);
        return;
    }

    contacts.classList.add("full-show");
    blurryBg.classList.add("show");
    opened = "contacts";
}

function closeContacts() {
    contacts.classList.remove("full-show");

    if (opened === "contacts") opened = "";
}

// ACCOUNT

function openAccount() {
    if (opened !== "" && opened !== "account") {
        closeOpened();
        setTimeout(openAccount, 600);
        return;
    }

    account.classList.add("full-show");
    blurryBg.classList.add("show");
    opened = "account";
}

function closeAccount() {
    account.classList.remove("full-show");

    if (opened === "account") opened = "";
}

// closeOpened() - bezarja az adott menut

function closeOpened() {
    if (opened === "ff") closeFF();
    if (opened === "contacts") closeContacts();
    if (opened === "account") closeAccount();

    opened = "";
}

function closeAll() {
    closeMenu();
}

// addEventListeners

blurryBg.addEventListener("click", closeAll);

document.querySelector(".menu-btn").addEventListener("click", openMenu);
document.querySelector(".menu-close-btn").addEventListener("click", closeMenu);

document.querySelector(".ff-btn-open").addEventListener("click", openFF);
document.querySelector(".ff-btn-close").addEventListener("click", closeFF);

document.querySelector(".contacts-btn").addEventListener("click", openContacts);
document.querySelector(".contacts-close-btn").addEventListener("click", closeContacts);

document.querySelector(".account-btn").addEventListener("click", openAccount);
document.querySelector(".account-close-btn").addEventListener("click", closeAccount);
