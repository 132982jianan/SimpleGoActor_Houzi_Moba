declare module 'cc' {
    export namespace _decorator {
        export function ccclass(name?: string): ClassDecorator;
        export function property(options?: unknown): PropertyDecorator;
    }

    export class Vec3 {
        public x: number;
        public y: number;
        public z: number;
        constructor(x?: number, y?: number, z?: number);
        set(x: number, y?: number, z?: number): this;
        clone(): Vec3;
    }

    export class Asset {
        public name: string;
        public readonly isValid: boolean;
    }

    export class Prefab extends Asset {}
    export class SpriteFrame extends Asset {}
    export class JsonAsset extends Asset {
        public json: unknown;
    }

    export class Component {
        public node: Node;
        public enabled: boolean;
        public readonly isValid: boolean;
        public destroy(): boolean;
        public scheduleOnce(cb: () => void, delay?: number): void;
        public unscheduleAllCallbacks(): void;
        public getComponent<T extends Component>(ctor: new (...args: any[]) => T): T | null;
        public getComponent(className: string): Component | null;
        public addComponent<T extends Component>(ctor: new (...args: any[]) => T): T;
    }

    export class Node {
        public name: string;
        public active: boolean;
        public layer: number;
        public readonly isValid: boolean;
        public parent: Node | null;
        public readonly children: Node[];
        public position: Vec3;
        public worldPosition: Vec3;
        public scale: Vec3;
        constructor(name?: string);
        public addChild(child: Node): void;
        public setParent(parent: Node | null): void;
        public removeFromParent(): void;
        public destroy(): boolean;
        public getChildByName(name: string): Node | null;
        public getChildByPath(path: string): Node | null;
        public getComponent<T extends Component>(ctor: new (...args: any[]) => T): T | null;
        public getComponent(className: string): Component | null;
        public getComponentInChildren<T extends Component>(ctor: new (...args: any[]) => T): T | null;
        public getComponentsInChildren<T extends Component>(ctor: new (...args: any[]) => T): T[];
        public addComponent<T extends Component>(ctor: new (...args: any[]) => T): T;
        public setSiblingIndex(index: number): void;
        public getPosition(out?: Vec3): Vec3;
        public setPosition(x: number | Vec3, y?: number, z?: number): void;
        public setScale(x: number | Vec3, y?: number, z?: number): void;
        public setRotationFromEuler(x: number, y: number, z: number): void;
        public on(type: string, callback: (...args: any[]) => void, target?: unknown): void;
        public off(type: string, callback?: (...args: any[]) => void, target?: unknown): void;
        public targetOff(target: unknown): void;
    }

    export namespace Node {
        export enum EventType {
            TOUCH_START = 'touch-start',
            TOUCH_MOVE = 'touch-move',
            TOUCH_END = 'touch-end',
            TOUCH_CANCEL = 'touch-cancel',
        }
    }

    export class EventTouch {
        public getUILocation(out?: { x: number; y: number }): { x: number; y: number };
    }

    export class Graphics extends Component {
        public fillColor: Color;
        public strokeColor: Color;
        public lineWidth: number;
        public clear(): void;
        public rect(x: number, y: number, w: number, h: number): void;
        public roundRect(x: number, y: number, w: number, h: number, r: number): void;
        public circle(cx: number, cy: number, r: number): void;
        public fill(): void;
        public stroke(): void;
    }

    export class Label extends Component {
        public string: string;
        public fontSize: number;
        public lineHeight: number;
        public color: Color;
    }

    export class SpriteAtlas extends Asset {
        public getSpriteFrames(): SpriteFrame[];
        public getSpriteFrame(name: string): SpriteFrame | null;
    }

    export class RichText extends Component {
        public string: string;
        public imageAtlas: SpriteAtlas | null;
    }

    export class EditBox extends Component {
        public string: string;
    }

    export class Button extends Component {
        public interactable: boolean;
    }

    export namespace Button {
        export enum EventType {
            CLICK = 'click',
        }
    }

    export class Sprite extends Component {
        public spriteFrame: SpriteFrame | null;
        public color: Color;
        public sizeMode: number;
    }

    export namespace Sprite {
        export enum SizeMode {
            CUSTOM = 0,
            TRIMMED = 1,
            RAW = 2,
        }
    }

    export class ParticleSystem extends Component {
        public play(): void;
        public stop(): void;
        public clear(): void;
    }

    export namespace animation {
        export class AnimationController extends Component {
            public setValue(name: string, value: unknown): void;
            public getValue(name: string): unknown;
        }
    }

    export class Canvas extends Component {}

    export class LabelOutline extends Component {
        public color: Color;
        public width: number;
    }

    export class Color {
        public r: number;
        public g: number;
        public b: number;
        public a: number;
        constructor(r?: number, g?: number, b?: number, a?: number);
    }

    export class UITransform extends Component {
        public width: number;
        public height: number;
        public setContentSize(width: number, height: number): void;
        public convertToNodeSpaceAR(worldPoint: Vec3, out?: Vec3): Vec3;
    }

    export class Widget extends Component {
        public isAlignTop: boolean;
        public isAlignBottom: boolean;
        public isAlignLeft: boolean;
        public isAlignRight: boolean;
        public top: number;
        public bottom: number;
        public left: number;
        public right: number;
    }

    export class Camera extends Component {
        public priority: number;
        public clearFlags: number;
        public clearColor: Color;
        public visibility: number;
        public near: number;
        public far: number;
        public fov: number;
        public convertToUINode(worldPos: Vec3, uiNode: Node, out?: Vec3): Vec3;
    }

    export class DirectionalLight extends Component {
        public illuminance: number;
    }

    export class UIOpacity extends Component {
        public opacity: number;
    }

    export enum KeyCode {
        KEY_W = 87,
        KEY_S = 83,
        KEY_A = 65,
        KEY_D = 68,
        KEY_J = 74,
        KEY_K = 75,
        KEY_L = 76,
        SPACE = 32,
        DIGIT_1 = 49,
        ARROW_UP = 38,
        ARROW_DOWN = 40,
        ARROW_LEFT = 37,
        ARROW_RIGHT = 39,
    }

    export class EventKeyboard {
        public keyCode: KeyCode;
    }

    export namespace Input {
        export enum EventType {
            KEY_DOWN = 'key-down',
            KEY_UP = 'key-up',
        }
    }

    export const input: {
        on(type: Input.EventType, cb: (event: EventKeyboard) => void, target?: unknown): void;
        off(type: Input.EventType, cb: (event: EventKeyboard) => void, target?: unknown): void;
    };

    export class Scene extends Node {}

    export namespace Director {
        export const EVENT_AFTER_SCENE_LAUNCH: string;
    }

    export const director: {
        getScene(): Scene | null;
        loadScene(sceneName: string, onLaunched?: () => void): boolean;
        addPersistRootNode(node: Node): void;
        on(type: string, cb: (...args: any[]) => void, target?: unknown): void;
        off(type: string, cb?: (...args: any[]) => void, target?: unknown): void;
    };

    export function instantiate(original: Prefab | Node): Node;
    export function log(...data: unknown[]): void;

    export const resources: {
        load<T extends Asset>(
            path: string,
            type: new (...args: any[]) => T,
            onComplete: (err: Error | null, asset: T) => void
        ): void;
        loadDir<T extends Asset>(
            dir: string,
            type: new (...args: any[]) => T,
            onComplete: (err: Error | null, assets: T[]) => void
        ): void;
    };

    export interface Tween<T> {
        to(duration: number, props: Partial<T>): Tween<T>;
        delay(duration: number): Tween<T>;
        call(cb: () => void): Tween<T>;
        start(): Tween<T>;
    }

    export function tween<T>(target: T): Tween<T>;
}
