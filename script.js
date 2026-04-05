class Character {
    static count = 0;
    #id
    #hp = 0;
    constructor(name, maxHp, power) {
        this.#id = Character.count++;
        this.name = name;
        if (maxHp <= 0) {
            console.warn(`Макс HP для ${name} має бути більше 0. Встановлено на 10 за замовчуванням.`);
            maxHp = 10;
        }
        this.maxHp = maxHp;
        if (power < 0) {
            console.warn(`Сила для ${name} не може бути від'ємною. Встановлено на 0 за замовчуванням.`);
            power = 0;
        }
        this.power = power;
        this.#hp = maxHp;
    }

    get hp() {
        return this.#hp;
    }

    get id() {
        return this.#id;
    }

    takeDamage(amount) {
        this.#hp -= amount;
        if (this.#hp < 0) {
            this.#hp = 0;
        }
    }

    heal(amount) {
        this.#hp += amount;
        if (this.#hp > this.maxHp) {
            this.#hp = this.maxHp;
        }
    }

    useSpecial(){}

}
const StatsLogger = {
    printStats() {
        const time = new Date().toLocaleTimeString();
        console.log(`[System ${time}]: Герой ${this.name} має ${this.hp} HP.`);
    }
};

Object.assign(Character.prototype, StatsLogger);

class Warrior extends Character{

    constructor(name, maxHp, power, stamina) {
        super(name, maxHp, power);
        if (stamina < 0) {
            console.warn(`Витривалість для ${name} не може бути від'ємною. Встановлено на 0 за замовчуванням.`);
            stamina = 0;
        }
        this.stamina = stamina;
    }

    battleCry() {
        this.stamina -= 10;
        if (this.stamina < 0) {
            this.stamina = 0;
        }
    }

    useSpecial() {
        this.battleCry()
    }
}

class Mage extends Character{
    constructor(name, maxHp, power, mana) {
        super(name, maxHp, power);
        if (mana < 0) {
            console.warn(`Мана для ${name} не може бути від'ємною. Встановлено на 0 за замовчуванням.`);
            mana = 0;
        }
        this.mana = mana;
    }

    castSpell() {
        this.mana -= 20;
        if (this.mana < 0) {
            this.mana = 0;
        }
    }

    useSpecial() {
        this.castSpell()
    }
}

class Archer extends Character {
    constructor(name, maxHp, power, arrows) {
        super(name, maxHp, power);
        if (arrows < 0) {
                        console.warn(`Стріли для ${name} не можуть бути від'ємними. Встановлено на 0 за замовчуванням.`);
            arrows = 0;
        }
        this.arrows = arrows;
    }

    shoot() {
        this.arrows -= 1;
        if (this.arrows < 0) {
            this.arrows = 0;
        }
    }

    useSpecial() {
        this.shoot()
    }
}

class CharacterFactory {
    static create(data) {
        switch (data.type) {
            case "warrior":
                return new Warrior(data.name, data.maxHp, data.power, data.special);
            case "mage":
                return new Mage(data.name, data.maxHp, data.power, data.special);
            case "archer":
                return new Archer(data.name, data.maxHp, data.power, data.special);
            default:
                console.error(`Невідомий тип героя: ${data.type}`);
                return null;
        }
    }

    static createFromForm(formData) {
        const type = formData.get("type");
        const name = formData.get("name");
        const maxHp = parseInt(formData.get("maxHp"));
        const power = parseInt(formData.get("power"));
        const special = parseInt(formData.get("special"));

        switch (type) {
            case "warrior":
                return new Warrior(name, maxHp, power, special);
            case "mage":
                return new Mage(name, maxHp, power, special);
            case "archer":
                return new Archer(name, maxHp, power, special);
            default:
                console.error(`Невідомий тип героя: ${type}`);
                return null;
        }
    }
}

class SquadManager {
    #members = [];

    addMember(character) {
        this.#members.push(character);
    }

    async loadHeroes(url) {
        try {
            const response = await fetch(url);
            const data = await response.json();
            data.forEach(hero => {
                let character = CharacterFactory.create(hero);

                if (character) {
                    this.#members.push(character);
                    console.log(`[System ${new Date().toLocaleTimeString()}]: Герой ${character.name} був завантажений зі списку.`);
                }
            });
        }
        catch (error) {
                        console.error("Помилка завантаження персонажів: ", error);
        }
    }

    renderAll() {
        const container = document.getElementById("squad-container");
        container.innerHTML = "";

        this.#members.forEach(member => {
            const memberDiv = document.createElement("div");
            memberDiv.classList.add("squad-member");
            memberDiv.classList.add(member.constructor.name);

            member.printStats();

            memberDiv.innerHTML += `
                <h4><div class="action-circle"></div>${member.constructor.name}</h4>
                <h3>${member.name}</h3>
                <p>HP: ${member.hp}/${member.maxHp}</p>
                <p>Power: ${member.power}</p>
            `;

            switch (member.constructor.name) {
                case "Warrior":
                    memberDiv.innerHTML += `<p>Stamina: ${member.stamina}</p>`;
                    break;
                case "Mage":
                    memberDiv.innerHTML += `<p>Mana: ${member.mana}</p>`;
                    break;
                case "Archer":
                    memberDiv.innerHTML += `<p>Arrows: ${member.arrows}</p>`;
                    break;
            }

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Х";
            deleteBtn.classList.add("delete-btn");
            deleteBtn.addEventListener("click", () => {
                this.#members = this.#members.filter(m => m.id !== member.id);
                console.log(`[System ${new Date().toLocaleTimeString()}]: Герой ${member.name} був видалений зі списку.`);
                this.renderAll();
            });

            const actionsDiv = document.createElement("div");
            actionsDiv.classList.add("actions");

            const healthDiv = document.createElement("div");
            healthDiv.classList.add("health-bar");

            const attackBtn = document.createElement("button");
            attackBtn.classList.add("action-btn");
            attackBtn.textContent = "Attack";
            attackBtn.addEventListener("click", () => {
                member.takeDamage(10);
                this.renderAll();
            });

            const healBtn = document.createElement("button");
            healBtn.textContent = "Heal";
            healBtn.classList.add("action-btn");
            healBtn.addEventListener("click", () => {
                member.heal(10);
                this.renderAll();
            });

            const specialBtn = document.createElement("button");
            specialBtn.textContent = "Use Special";
            specialBtn.classList.add("action-btn");
            specialBtn.addEventListener("click", () => {
                member.useSpecial();
                this.renderAll();
            });

            memberDiv.appendChild(deleteBtn);
            healthDiv.appendChild(attackBtn);
            healthDiv.appendChild(healBtn);
            actionsDiv.appendChild(healthDiv);
            actionsDiv.appendChild(specialBtn);

            memberDiv.appendChild(actionsDiv)
            container.appendChild(memberDiv);
        });
    }
}

class FormRealizer {

    static specialContainer = document.getElementById("special-ability-container");
    static form = document.getElementById("add-character-form");
    static loadForm = document.getElementById("load-from-file-form");

    static selectedType = "";
    static placeholderText = "";
    static typeButtons = {
        warrior: document.getElementById("add-warrior"),
        mage: document.getElementById("add-mage"),
        archer: document.getElementById("add-archer")
    };

    static setup() {
        this.typeButtons.warrior.addEventListener("click", () => this.selectType("warrior"));
        this.typeButtons.mage.addEventListener("click", () => this.selectType("mage"));
        this.typeButtons.archer.addEventListener("click", () => this.selectType("archer"));
    }

    static selectType(type) {
        this.selectedType = type;

        Object.values(this.typeButtons).forEach(btn => btn.classList.remove("active"));
        this.typeButtons[type].classList.add("active");

        if (type === "warrior") this.placeholderText = "Stamina";
        else if (type === "mage") this.placeholderText = "Mana";
        else if (type === "archer") this.placeholderText = "Arrows";

        this.specialContainer.innerHTML = `
            <input type="number" name="special" placeholder="${this.placeholderText}" required>
        `;
    }

    static submitForm(squadManager) {
        this.form.addEventListener("submit", (e) => {
            e.preventDefault();

            if (!this.selectedType) {
                alert("Будь ласка, оберіть тип героя (Warrior, Mage або Archer)!");
                return;
            }

            const formData = new FormData(this.form);

            formData.append("type", this.selectedType);

            const newHero = CharacterFactory.createFromForm(formData);

            if (newHero) {
                console.log(`[System ${ new Date().toLocaleTimeString()}]: Герой ${newHero.name} був доданий до списку.`);
                squadManager.addMember(newHero);
                squadManager.renderAll();

                this.form.reset();
                this.specialContainer.innerHTML = "";
            }
        });
    }

    static submitLoadForm(squadManager) {
        this.loadForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const fileInput = document.getElementById("file-input");

            const file = fileInput.files[0];

            if (!file) {
                alert("Будь ласка, виберіть файл!");
                return;
            }

            const fileUrl = URL.createObjectURL(file);

            squadManager.loadHeroes(fileUrl).then(() => {
                squadManager.renderAll();
                this.loadForm.reset();
            });
        });
    }
}

window.onload = (event) => {
    const squadManager = new SquadManager();
    squadManager.loadHeroes("online-json-editor.json").then(() => {
        squadManager.renderAll();
    });

    FormRealizer.setup();
    FormRealizer.submitForm(squadManager);
    FormRealizer.submitLoadForm(squadManager);
}