"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.goldOf = void 0;
const Gold_1 = __importDefault(require("@civ-clone/base-city-yield-gold/Gold"));
/** `player`'s gold, or `null` if they have no treasury of it. */
const goldOf = (playerTreasuries, player) => {
    var _a;
    return (_a = playerTreasuries.filter((treasury) => treasury.player() === player && treasury.yield() === Gold_1.default)[0]) !== null && _a !== void 0 ? _a : null;
};
exports.goldOf = goldOf;
//# sourceMappingURL=gold.js.map