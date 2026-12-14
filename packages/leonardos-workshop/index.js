"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.options = void 0;
const leonardosWorkshop_1 = require("@civ-clone/base-leonardos-workshop/leonardosWorkshop");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const options_1 = __importDefault(require("./options"));
exports.options = options_1.default;
// A game whose rule set already has Leonardo's Workshop keeps its own.
if (!(0, leonardosWorkshop_1.hasLeonardosWorkshop)(defaultGame_1.defaultGame)) {
    (0, leonardosWorkshop_1.register)(defaultGame_1.defaultGame, options_1.default);
}
//# sourceMappingURL=index.js.map