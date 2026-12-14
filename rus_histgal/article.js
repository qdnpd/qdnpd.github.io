// modify image offset
const images = document.querySelectorAll("img");
const body = document.querySelector("body");

const centering_layer = document.createElement("div");
body.appendChild(centering_layer);
centering_layer.setAttribute("id", "centering-layer");

const centering_bg = document.createElement("div");
centering_layer.appendChild(centering_bg);
centering_bg.setAttribute("id", "centering-bg");

var centered_img = null;
var img_center_timestamp = 0;

class CenteredImage {
    #html_e = null;
    #is_being_dragged = false;
    #scale = 1;

    //#scale_max = 0;
    //#scale_min = 0;

    mouse_down_ev(e) {
        if(e.button == 0) {
            this.#is_being_dragged = true;
            this.#html_e.style.setProperty("cursor", "grabbing");
        }
    }

    mouse_up_ev(e) {
        if(e.button == 0) {
            this.#is_being_dragged = false;
            this.#html_e.style.removeProperty("cursor");
        }
    }

    mouse_move_ev(e) {
        if(this.#is_being_dragged) {
            let x = this.#html_e.offsetLeft + e.movementX;
            let y = this.#html_e.offsetTop + e.movementY;

            this.#html_e.style.setProperty("left", `${x}px`);
            this.#html_e.style.setProperty("top", `${y}px`);
        }
    }

    wheel_ev(e) {
        e.preventDefault();
        this.#scale += e.deltaY * -0.0025;
        this.#scale = Math.min(Math.max(0.125, this.#scale), 4);

        //if(scale <= this.#scale_max && scale >= this.#scale_min) {
            this.#html_e.style.setProperty("transform", `scale(${this.#scale})`);
        //}
    }

    destroy() {
        this.#html_e.remove();
    }

    constructor(src) {
        this.#html_e = document.createElement("img");
        this.#html_e.setAttribute("src", src);

        this.mouse_down_ev = this.mouse_down_ev.bind(this);
        this.mouse_up_ev = this.mouse_up_ev.bind(this);
        this.mouse_move_ev = this.mouse_move_ev.bind(this);
        this.wheel_ev = this.wheel_ev.bind(this);

        this.#html_e.addEventListener("mousedown", this.mouse_down_ev);
        this.#html_e.addEventListener("mouseup", this.mouse_up_ev);
        this.#html_e.addEventListener("mousemove", this.mouse_move_ev);
        //this.#html_e.addEventListener("wheel", this.wheel_ev);

        this.#html_e.draggable = false;

        centering_layer.appendChild(this.#html_e);
    }
}

function center_image(src) {
    img_center_timestamp = Date.now();
    centering_layer.classList.add("active");
    centered_img = new CenteredImage(src);
}

function uncenter_image() {
    let time = Date.now();
    if(time - img_center_timestamp < 50) {
        return;
    }

    centering_layer.classList.remove("active");
    centered_img.destroy();
    centered_img = null;
}

function img_click() {
    if(!centered_img) {
        center_image(this.currentSrc);
    }
}

function setup_events() {
    images.forEach((img) => 
    {
        img.classList.forEach((c) => 
        {
            if(c == "clickable") {
                img.addEventListener("click", img_click);
                return;
            }
        });
    });

    centering_bg.addEventListener("click", () => {
        if(centered_img) {
            uncenter_image();
        }
    })

    document.addEventListener("keydown", (event) => {
        if(event.key == "Escape" && centered_img) {
            uncenter_image();
        }
    })

    centering_layer.addEventListener("wheel", (e) => {
        if(centered_img) {
            centered_img.wheel_ev(e);
        }
    })
}

setup_events();