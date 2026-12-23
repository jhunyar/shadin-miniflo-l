"use strict";

var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};

class ShadingDisplay extends BaseInstrument {
    constructor() {
        super();
        this.eventBus = "";
        this.isProcessingEvent = false;
    }
    get templateID() { return "shading-display"; }
    Init() {
        super.Init();
        this.eventBusUpdate();
    }
    Update() {
        super.Update();
        this.eventBusUpdate();
        if (!Gauge.interrupt && !Gauge.testMode) {
            ClickEventHandler.handle();
            KnobEventHandler.handle();
            FuelFlow.update();
        }
    }
    async connectedCallback() {
        super.connectedCallback();
        this.eventBus = "";
        await WelcomeSequence.show(); // Not working
        Endurance.init();
        FuelFlow.init();
        FuelStatus.init();
        FulStatus.init();
        LowFuelStatus.init();
        TestSequence.init();
    }
    disconnectedCallback() {
    }
    eventBusUpdate() {
        if (this.eventBus !== "" && !this.isProcessingEvent) {
            this.isProcessingEvent = true;
            // ClickEventHandler.handle(this.eventBus); 
            this.eventBus = "";
            setTimeout(() => (this.isProcessingEvent = false), 300);
        }
    }
}
class Gauge {
}
Gauge.interrupt = false;
Gauge.testMode = false;
class ClickEventHandler {
    static async handle() {
        const element = document.getElementById("Multidigit2");
        element.classList.remove("blink"); // Remove the blink class on any user interaction
        // * TEST BUTTON
        if (SimVar.GetSimVarValue("L:MPV_BUTTON_ENTER_TEST", "number") == 1) {
            await TestSequence.show();
            SimVar.SetSimVarValue('L:MPV_BUTTON_ENTER_TEST', "number", 0);
        }
        // * LEFT SWITCH
        if (SimVar.GetSimVarValue("L:MPV_FFG_Switch_1", "number") == 0) {
            FuelStatus.updateFuelRemaining();
            SimVar.SetSimVarValue('L:MPV_FFG_Switch_1', "number", 1);
        }
        if (SimVar.GetSimVarValue("L:MPV_FFG_Switch_1", "number") == 2) {
            FuelStatus.updateFuelUsed();
            SimVar.SetSimVarValue('L:MPV_FFG_Switch_1', "number", 1);
        }
        // * RIGHT SWITCH
        if (SimVar.GetSimVarValue("L:MPV_FFG_Switch_2", "number") == 0) {
            Fuel.fullFuel();
            FuelStatus.updateFuelRemaining();
            SimVar.SetSimVarValue('L:MPV_FFG_Switch_2', "number", 1);
        }
        if (SimVar.GetSimVarValue("L:MPV_FFG_Switch_2", "number") == 2) {
            Fuel.increaseFuel();
            (() => __awaiter(this, void 0, void 0, function* () {
                Gauge.interrupt = true;
                DOM_Updater.updateDOM(document.getElementById("Multidigit2"), Fuel.FuelQTE);
                yield Actions.sleep(500);
                Gauge.interrupt = false;
            }))();
            SimVar.SetSimVarValue('L:MPV_FFG_Switch_2', "number", 1);
        }
    }
}
class KnobEventHandler {
    static handle() {
        const element = document.getElementById("Multidigit2");
        element.classList.remove("blink"); // Remove the blink class on any user interaction

        switch (SimVar.GetSimVarValue("L:MPV_KNOB_LB_RESERVE", "number")) {
            case 0:
                FuelStatus.GalToDest();
                break;
            case 1:
                FuelStatus.GalReserve();
                break;
            case 2:
                FuelStatus.NMperGallon();
                break;
            case 3:
                Endurance.update();
                break;
        }
    }
}
class DOM_Updater {
    static clearDOM(element) { element.innerHTML = "   "; }
    static updateDOM(element, value, classes = null) {
        const formattedValue = (typeof value === "string")
            ? value.replace(/ /g, "!") // Replace spaces with ! (all off space in the font used) to keep text spaced evenly
            : value.toString();

        element.innerHTML = formattedValue;

        if (classes) {
            element.className = "";
            element.classList.add(...classes.split(" "))
        }
    }
}
class Tank {
}
Tank.TankMax = 109;
Tank.TankMin = 3;
class Fuel {
    static update() {
        FuelStatus.updateFuelRemaining();
    }
    static fullFuel() {
        if (Gauge.interrupt || Gauge.testMode)
            return;
        this.FuelQTE = Tank.TankMax;
    }
    static increaseFuel() {
        if (Gauge.interrupt || Gauge.testMode)
            return;
        if (this.FuelQTE >= Tank.TankMax)
            this.FuelQTE = 0;
        else
            this.FuelQTE += 1;
    }
}
Fuel.FuelQTE = 0;
Fuel._fuelFlow = 0;
Fuel._lastUpdateTime = 0;
// SoftKeys
class FuelStatus {
    static init() {
        this._element = document.getElementById("Multidigit2");
    }
    static updateFuelUsed() {
        return __awaiter(this, void 0, void 0, function* () {
            Gauge.interrupt = true;
            DOM_Updater.updateDOM(this._element, Math.round(SimVar.GetSimVarValue("FUEL USED SINCE START", "gallons")));
            yield Actions.sleep(3000);
            Gauge.interrupt = false;
        });
    }
    static updateFuelRemaining() {
        return __awaiter(this, void 0, void 0, function* () {
            Gauge.interrupt = true;
            DOM_Updater.updateDOM(this._element, Fuel.FuelQTE);
            yield Actions.sleep(3000);
            Gauge.interrupt = false;
        });
    }
    static NMperGallon() {
        return __awaiter(this, void 0, void 0, function* () {
            if (Gauge.interrupt || Gauge.testMode)
                return;
            Gauge.interrupt = true;
            if (SimVar.GetSimVarValue("ENG FUEL FLOW GPH:1", "gallons per hour") == 0)
                DOM_Updater.updateDOM(document.getElementById("Multidigit2"), "---");
            else
                DOM_Updater.updateDOM(document.getElementById("Multidigit2"), Math.round(SimVar.GetSimVarValue("GPS GROUND SPEED", "knots") / SimVar.GetSimVarValue("ENG FUEL FLOW GPH:1", "gallons per hour")));
            Gauge.interrupt = false;
            yield Actions.sleep(500); // Lower the sleep
        });
    }
    static GalToDest() {
        return __awaiter(this, void 0, void 0, function* () {
            if (Gauge.interrupt || Gauge.testMode)
                return;
            Gauge.interrupt = true;
            const distance = Math.round(SimVar.GetSimVarValue("GPS WP DISTANCE", "nautical miles"));
            const speed = SimVar.GetSimVarValue("GPS GROUND SPEED", "knots");
            const gph = SimVar.GetSimVarValue("ENG FUEL FLOW GPH:1", "gallons per hour");
            const galtoDest = Math.round(distance / (speed / gph));

            const element = document.getElementById("Multidigit2");

            if (distance == 0) // There is no destination set or the destination has been reached
                DOM_Updater.updateDOM(document.getElementById("Multidigit2"), "---"); 
            else if (Fuel.FuelQTE - galtoDest < 0) {
                if (Fuel.FuelQTE - galtoDest < -99) { // Prevent overloading the display
                    DOM_Updater.updateDOM(element, -99);
                    element.classList.add("blink");
                } else {
                    DOM_Updater.updateDOM(element, Fuel.FuelQTE - galtoDest); // Show negative fuel and blink
                    element.classList.add("blink");
                };
            } else {
                DOM_Updater.updateDOM(element, galtoDest); // Sufficient fuel
                element.classList.remove("blink");
            }
            Gauge.interrupt = false;
            yield Actions.sleep(500); // Lower sleep
        });
    }
    static GalReserve() {
        return __awaiter(this, void 0, void 0, function* () {
            if (Gauge.interrupt || Gauge.testMode) return;
    
            Gauge.interrupt = true;
    
            const galToDest = Math.round(SimVar.GetSimVarValue("GPS WP DISTANCE", "nautical miles") / 
                (SimVar.GetSimVarValue("GPS GROUND SPEED", "knots") / SimVar.GetSimVarValue("ENG FUEL FLOW GPH:1", "gallons per hour")));
            let reserve = Fuel.FuelQTE - galToDest;
    
            const element = document.getElementById("Multidigit2");
    
            // Calculate fuel flow and endurance at the destination
            const fuelFlow = SimVar.GetSimVarValue("ENG FUEL FLOW GPH:1", "gallons per hour");
            const enduranceAtDestination = fuelFlow > 0 ? reserve / fuelFlow : 0;
    
            // Check if endurance at the destination is less than 0.75 hours (45 minutes)
            if (enduranceAtDestination < 0.75) {
                if (reserve < -99) { // Prevent overloading the display
                    reserve = -99
                }
                // Blink the text if endurance at destination is less than 45 minutes
                DOM_Updater.updateDOM(element, reserve, "blink");
            } else {
                // Remove the blink class if endurance at destination is sufficient
                DOM_Updater.updateDOM(element, reserve);
                element.classList.remove("blink");
            }
            Gauge.interrupt = false;
            yield Actions.sleep(500); // This is likely always going to delay the rendering of the fuel flow - should try to resolve this
        });
    }
}
class FulStatus {
    static init() {
        this._element = document.getElementById("Multidigit");
        this._element_2 = document.getElementById("Multidigit2");
    }
    static update() {
        return __awaiter(this, void 0, void 0, function* () {
            DOM_Updater.updateDOM(this._element, "FUL");
            DOM_Updater.updateDOM(this._element_2, "109");
            yield Actions.sleep(2000); // This is likely always going to delay the rendering of the fuel flow - should try to resolve this
            SevenSegment.clearAllSegments();
        });
    }
}
class LowFuelStatus {
    static init() {
        this._element = document.getElementById("Multidigit");
    }
    static update() {
        return __awaiter(this, void 0, void 0, function* () {
            DOM_Updater.updateDOM(this._element, "LoF");
            FuelStatus.updateFuelRemaining();
            yield Actions.sleep(2000); // This is likely always going to delay the rendering of the fuel flow - should try to resolve this
        });
    }
}

// Stardrifter's welcome sequence
class WelcomeSequence {
    static init() {
        this._element = document.getElementById("Multidigit");
        this._element_2 = document.getElementById("Multidigit2");
    }
    static async show() {
        Gauge.interrupt = true;
        Gauge.testMode = true;
        let testArray = [" ", " ", " ", " ", " ", " ", "S", "h", "a", "d", "i", "n", " ", "A", "v", "i", "o", "n", "i", "c", "s"];
        for (let j = 0; j < testArray.length; j++) {
            DOM_Updater.updateDOM(
                document.getElementById("Multidigit"),
                testArray[(j) % testArray.length] +
                testArray[(j + 1) % testArray.length] +
                testArray[(j + 2) % testArray.length]
            );
            DOM_Updater.updateDOM(
                document.getElementById("Multidigit2"),
                testArray[(j + 3) % testArray.length] +
                testArray[(j + 4) % testArray.length] +
                testArray[(j + 5) % testArray.length]
            );
            await Actions.sleep(100);
        }
        await Actions.sleep(2000);
        Gauge.interrupt = false;
        Gauge.testMode = false;
    }
}

// Stardrifter's test sequence
class TestSequence {
    static init() {
        this._element = document.getElementById("Multidigit");
        this._element_2 = document.getElementById("Multidigit2");
    }
    static async show() {
        Gauge.interrupt = true;
        Gauge.testMode = true;
        SimVar.SetSimVarValue('L:MPV_BUTTON_ENTER_TEST', "number", 0);
        let testArray = [" ", " ", " ", " ", " ", " ", "8.", "8.", "8.", "8."];
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < testArray.length; j++) {
                DOM_Updater.updateDOM(
                    document.getElementById("Multidigit"),
                    testArray[(j) % testArray.length] +
                    testArray[(j + 1) % testArray.length] +
                    testArray[(j + 2) % testArray.length]
                );
                DOM_Updater.updateDOM(
                    document.getElementById("Multidigit2"),
                    testArray[(j + 3) % testArray.length] +
                    testArray[(j + 4) % testArray.length] +
                    testArray[(j + 5) % testArray.length]
                );
                await Actions.sleep(100);
            }
        }
        SevenSegment.ShowGood();
        await Actions.sleep(2000);
        SevenSegment.showUnits();
        await Actions.sleep(2000);
        await LowFuelStatus.update();
        await FulStatus.update();
        SevenSegment.ShowVersion();
        await Actions.sleep(2000);
        Gauge.interrupt = false;
        Gauge.testMode = false;
    }
}
// Knob
class Endurance {
    static init() {
        this._element = document.getElementById("Multidigit2");
    }
    static update() {
        return __awaiter(this, void 0, void 0, function* () {
            if (Gauge.interrupt || Gauge.testMode) return;
            this._fuelQTE = Fuel.FuelQTE;
            this._fuelFlow = SimVar.GetSimVarValue("ENG FUEL FLOW GPH:1", "gallons per hour");
            if (this._fuelQTE == Tank.TankMin)
                this._endurance = 0;
            else if (this._fuelFlow > 0)
                this._endurance = this._fuelQTE / this._fuelFlow;
            else
                this._endurance = 0;
            const hours = Math.floor(this._endurance);
            const minutes = Math.floor((this._endurance - hours) * 60);
            const formattedMinutes = minutes < 10 ? "0" + minutes.toString() : minutes;
            const enduranceFormatted = `${hours}.${formattedMinutes}`;
            if (this._endurance < 0.75) { // 45 minutes of fuel
                DOM_Updater.updateDOM(this._element, enduranceFormatted, "blink");
            } else {
                DOM_Updater.updateDOM(this._element, enduranceFormatted);
                element.classList.remove("blink");
            }
        });
    }
}
Endurance._fuelQTE = 0;
Endurance._fuelFlow = 0;
Endurance._endurance = 0;
class FuelFlow {
    static init() {
        this._element = document.getElementById("Multidigit");
    }
    static update() {
        if (Gauge.testMode)
            return;
        this._fuelFlow = SimVar.GetSimVarValue("ENG FUEL FLOW GPH:1", "gallons per hour");
        DOM_Updater.updateDOM(this._element, parseFloat(this._fuelFlow.toFixed(1))); // Stardrifter edit from toFixed(2)
    }
}
FuelFlow._fuelFlow = 0; // Why are we resetting this value here?
class Actions {
    static sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

class SevenSegment {
    static clearAllSegments() {
        DOM_Updater.updateDOM(document.getElementById("Multidigit"), "---");
        DOM_Updater.updateDOM(document.getElementById("Multidigit2"), "---");
    }
    static showUnits() {
        DOM_Updater.updateDOM(document.getElementById("Multidigit"), "88.8"); // K-Factor, placeholder value
        DOM_Updater.updateDOM(document.getElementById("Multidigit2"), "gal"); // Unit of fuel measure
    }
    static ShowGood() {
        DOM_Updater.updateDOM(document.getElementById("Multidigit"), "-Go");
        DOM_Updater.updateDOM(document.getElementById("Multidigit2"), "od-");
    }
    static ShowVersion() {
        DOM_Updater.updateDOM(document.getElementById("Multidigit"), "60.0"); // Software version of reference processor board 190555 Rev B
        DOM_Updater.updateDOM(document.getElementById("Multidigit2"), "1.72"); // Revision of reference processor board 190555 Rev B
    }
}
registerInstrument('shading-display', ShadingDisplay);
