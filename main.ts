/**
 * Cac trang thai cua timer:
 */
/**
 * 0: IDLE (mat cuoi, cho reset/bat dau)
 */
/**
 * 1: HOLDING (dang giu A+B de chuan bi)
 */
/**
 * 2: RUNNING (dang dem gio)
 */
/**
 * 3: STOPPED (da dung gio, hien ket qua)
 */
function show_idle () {
    basic.clearScreen()
    basic.showIcon(IconNames.Happy)
}
function show_ready_lights () {
    // Den 1 o (0, 0), den 2 o (4, 0) sang bao hieu san sang
    led.plot(0, 0)
    led.plot(2, 1)
    led.plot(2, 2)
    led.plot(1, 3)
    led.plot(3, 3)
}
input.onLogoEvent(TouchButtonEvent.Pressed, function () {
    state = 0
    ready_to_start = false
    final_ms = 0
    show_idle()
})
let solve_start = 0
let hold_start = 0
let final_ms = 0
let ready_to_start = false
let state = 0
// Nguong rung chan nhe (gia tri binh thuong ~1024mg; rung nhe/dat rubik thuong ~1150 - 1350mg)
let SHAKE_THRESHOLD = 1220
// Khoi tao ban dau: hien mat cuoi
show_idle()
basic.forever(function () {
    let both_pressed: any;
let held_time: number;
let acc: number;
let seconds: number;
// Trang thai 0 hoac 3: Cho nguoi choi nhan giu dong thoi A va B
    if (state == 0 || state == 3) {
        if (input.buttonIsPressed(Button.A) && input.buttonIsPressed(Button.B)) {
            state = 1
            ready_to_start = false
            hold_start = input.runningTime()
            basic.clearScreen()
            // Bat den 1 (mau do tren ma tran LED)
            led.plot(0, 0)
        }
    } else if (state == 1) {
        // Trang thai 1: Dang giu A+B -> sau 1s sang den thu 2 -> tha 2 nut thi bat dau dem
        both_pressed = input.buttonIsPressed(Button.A) && input.buttonIsPressed(Button.B)
        held_time = input.runningTime() - hold_start
        if (both_pressed) {
            if (held_time >= 1000 && !(ready_to_start)) {
                ready_to_start = true
                show_ready_lights()
            }
        } else if (ready_to_start) {
            // Chuyen sang trang thai dem gio
            state = 2
            ready_to_start = false
            solve_start = input.runningTime()
            basic.clearScreen()
            // Cham ngan chong rung nhip luc vua tha tay
            basic.pause(150)
        } else {
            // Tha tay som khi chua du 1s -> quay ve mat cuoi
            state = 0
            show_idle()
        }
    } else if (state == 2) {
        // Trang thai 2: Dang dem gio -> cho rung chan nhe (rubik cham ban / dap nhe) thi dung
        // Cham 1 diem nhap nhe o giua (2, 2) de biet dang chay ma khong lam cham vong lap
        led.toggle(2, 2)
        acc = input.acceleration(Dimension.Strength)
        if (acc >= SHAKE_THRESHOLD) {
            final_ms = input.runningTime() - solve_start
            state = 3
            basic.clearScreen()
            // Quy doi mili-giay sang giay (lam tron 2 chu so thap phan)
            seconds = Math.round(final_ms / 10) / 100
            basic.showNumber(seconds)
        }
    }
    basic.pause(20)
})
