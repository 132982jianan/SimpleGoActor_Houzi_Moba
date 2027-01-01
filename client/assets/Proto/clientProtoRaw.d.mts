import * as $protobuf from "protobufjs";
import type Long from "long";
/** Namespace simplegoactor. */
export namespace simplegoactor {

    /** Namespace client. */
    namespace client {

        /** MsgId enum. */
        enum MsgId {
            MSG_ID_NONE = 0,
            HEART_REQ = 101,
            HEART_RESP = 102,
            PLAYER_LOGIN_REQ = 103,
            PLAYER_LOGIN_RESP = 104,
            UPDATE_PROFILE_REQ = 105,
            UPDATE_PROFILE_RESP = 106,
            STATUS_NOTIFY_PUSH = 130,
            TIPS_PUSH = 132,
            ACCOUNT_KICKED_PUSH = 134,
            CLOCK_SYNC_PUSH = 136,
            HERO_UNLOCK_REQ = 201,
            HERO_UNLOCK_RESP = 202,
            HERO_SWITCH_REQ = 203,
            HERO_SWITCH_RESP = 204,
            HERO_DETAIL_REQ = 205,
            HERO_DETAIL_RESP = 206,
            HERO_ATTR_PROMOTE_REQ = 207,
            HERO_ATTR_PROMOTE_RESP = 208,
            SHOP_BUY_REQ = 251,
            SHOP_BUY_RESP = 252,
            BAG_HANDLE_REQ = 253,
            BAG_HANDLE_RESP = 254,
            AUCTION_LIST_ITEM_REQ = 301,
            AUCTION_LIST_ITEM_RESP = 302,
            AUCTION_BID_REQ = 303,
            AUCTION_BID_RESP = 304,
            AUCTION_QUERY_LIST_REQ = 305,
            AUCTION_QUERY_LIST_RESP = 306,
            FOLLOW_OP_REQ = 351,
            FOLLOW_OP_RESP = 352,
            FOLLOW_LIST_REQ = 353,
            FOLLOW_LIST_RESP = 354,
            PLAYER_SEARCH_REQ = 355,
            PLAYER_SEARCH_RESP = 356,
            USER_STATUS_QUERY_REQ = 357,
            USER_STATUS_QUERY_RESP = 358,
            CHAT_SEND_REQ = 359,
            CHAT_SEND_RESP = 360,
            USER_STATUS_CHANGE_PUSH = 380,
            CHAT_MSG_PUSH = 382,
            ROOM_VALIDATE_OPEN_REQ = 401,
            ROOM_VALIDATE_OPEN_RESP = 402,
            ROOM_MY_REQ = 403,
            ROOM_MY_RESP = 404,
            ROOM_INVITE_REQ = 405,
            ROOM_INVITE_RESP = 406,
            ROOM_INVITE_REPLY_REQ = 407,
            ROOM_INVITE_REPLY_RESP = 408,
            ROOM_APPLY_JOIN_REQ = 409,
            ROOM_APPLY_JOIN_RESP = 410,
            ROOM_APPLY_REPLY_REQ = 411,
            ROOM_APPLY_REPLY_RESP = 412,
            ROOM_KICK_REQ = 413,
            ROOM_KICK_RESP = 414,
            ROOM_LEAVE_REQ = 415,
            ROOM_LEAVE_RESP = 416,
            ROOM_START_GAME_REQ = 417,
            ROOM_START_GAME_RESP = 418,
            MATCH_START_REQ = 419,
            MATCH_START_RESP = 420,
            MATCH_CANCEL_REQ = 421,
            MATCH_CANCEL_RESP = 422,
            RECONNECT_BATTLE_REQ = 423,
            RECONNECT_BATTLE_RESP = 424,
            ROOM_STATE_PUSH = 480,
            ROOM_INVITE_PUSH = 482,
            ROOM_APPLY_JOIN_PUSH = 484,
            MATCH_SUCCESS_PUSH = 486,
            BATTLE_PERCENT_REQ = 501,
            BATTLE_START_READY_REQ = 503,
            BATTLE_FRAME_INPUT_REQ = 505,
            BATTLE_REPAIR_FRAME_REQ = 507,
            BATTLE_UPLOAD_SCORE_REQ = 509,
            BATTLE_TEAM_INFO_REQ = 511,
            BATTLE_TEAM_INFO_RESP = 512,
            BATTLE_GAME_OVER_REQ = 513,
            BATTLE_GAME_OVER_RESP = 514,
            LIVE_ENTER_REQ = 515,
            LIVE_ENTER_RESP = 516,
            LIVE_LEAVE_REQ = 517,
            LIVE_LEAVE_RESP = 518,
            BATTLE_PERCENT_PUSH = 580,
            BATTLE_START_PUSH = 582,
            BATTLE_FRAME_PUSH = 584,
            BATTLE_REPAIR_FRAME_PUSH = 586,
            BATTLE_SETTLE_PUSH = 588,
            LIVE_FRAME_PUSH = 590,
            LIVE_VIEWER_COUNT_PUSH = 592,
            FREE_COIN_REQ = 601,
            FREE_COIN_RESP = 602,
            SIGN_IN_REQ = 603,
            SIGN_IN_RESP = 604,
            DRAW_REQ = 605,
            DRAW_RESP = 606,
            DAILY_TASK_BOX_REQ = 607,
            DAILY_TASK_BOX_RESP = 608,
            SHARE_GAME_REQ = 609,
            SHARE_GAME_RESP = 610,
            RANK_LIST_REQ = 611,
            RANK_LIST_RESP = 612,
            HISTORY_LIST_REQ = 613,
            HISTORY_LIST_RESP = 614,
            HISTORY_DETAIL_REQ = 615,
            HISTORY_DETAIL_RESP = 616
        }

        /** ErrorCode enum. */
        enum ErrorCode {
            ERROR_CODE_OK = 0,
            ERROR_CODE_UNKNOWN = 1,
            ERROR_CODE_INVALID_PARAM = 2,
            ERROR_CODE_NOT_LOGGED_IN = 3,
            ERROR_CODE_SERVICE_UNAVAILABLE = 4,
            ERROR_CODE_CONFIG_NOT_FOUND = 5,
            LOGIN_INVALID_ACCOUNT = 101,
            LOGIN_TOKEN_INVALID = 102,
            LOGIN_ACCOUNT_BLOCKED = 103,
            LOGIN_ALREADY_ONLINE = 104,
            PROFILE_NICKNAME_INVALID = 105,
            PROFILE_NICKNAME_EXISTS = 106,
            HERO_NOT_FOUND = 201,
            HERO_ALREADY_UNLOCKED = 202,
            HERO_NOT_UNLOCKED = 203,
            HERO_ALREADY_SELECTED = 204,
            HERO_ATTR_PROMOTE_MAX = 205,
            HERO_ATTR_ITEM_INVALID = 206,
            ASSET_COIN_NOT_ENOUGH = 251,
            BAG_ITEM_NOT_ENOUGH = 252,
            BAG_GRID_FULL = 253,
            SHOP_NOT_OPEN = 254,
            BAG_ITEM_CANNOT_SELL = 255,
            AUCTION_PRICE_TOO_LOW = 301,
            AUCTION_LIST_FULL = 302,
            AUCTION_ALREADY_LISTED = 303,
            AUCTION_NOT_FOUND = 304,
            AUCTION_SELF_BID = 305,
            AUCTION_ALREADY_HIGHEST = 306,
            AUCTION_BID_TOO_LOW = 307,
            FOLLOW_SELF_FORBIDDEN = 351,
            FOLLOW_TARGET_NOT_FOUND = 352,
            CHAT_CONTENT_INVALID = 353,
            CHAT_TARGET_OFFLINE = 354,
            CHAT_NOT_IN_ROOM = 355,
            ROOM_NOT_FOUND = 401,
            ROOM_ALREADY_IN_ROOM = 402,
            ROOM_NOT_IN_ROOM = 403,
            ROOM_NOT_OWNER = 404,
            ROOM_TEAM_FULL = 405,
            ROOM_ALREADY_GAMING = 406,
            ROOM_TARGET_BUSY = 407,
            MATCH_ALREADY_MATCHING = 408,
            MATCH_NOT_MATCHING = 409,
            MATCH_CANNOT_CANCEL = 410,
            BATTLE_NOT_FOUND = 501,
            BATTLE_ALREADY_OVER = 502,
            LIVE_TARGET_NOT_GAMING = 503,
            LIVE_ALREADY_WATCHING = 504,
            LIVE_NOT_WATCHING = 505,
            ACTIVITY_ALREADY_CLAIMED = 601,
            ACTIVITY_NOT_REACHED = 602,
            SIGN_IN_INVALID_DAY = 603,
            DRAW_LIMIT_REACHED = 604,
            HISTORY_NOT_FOUND = 605
        }

        /** Properties of a ClientMsg. */
        interface IClientMsg {

            /** ClientMsg msgId */
            msgId?: (number|null);

            /** ClientMsg seq */
            seq?: (number|null);

            /** ClientMsg body */
            body?: (Uint8Array|null);
        }

        /** Represents a ClientMsg. */
        class ClientMsg implements IClientMsg {

            /**
             * Constructs a new ClientMsg.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IClientMsg);

            /** ClientMsg msgId. */
            public msgId: number;

            /** ClientMsg seq. */
            public seq: number;

            /** ClientMsg body. */
            public body: Uint8Array;

            /**
             * Creates a new ClientMsg instance using the specified properties.
             * @param [properties] Properties to set
             * @returns ClientMsg instance
             */
            public static create(properties?: simplegoactor.client.IClientMsg): simplegoactor.client.ClientMsg;

            /**
             * Encodes the specified ClientMsg message. Does not implicitly {@link simplegoactor.client.ClientMsg.verify|verify} messages.
             * @param message ClientMsg message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IClientMsg, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified ClientMsg message, length delimited. Does not implicitly {@link simplegoactor.client.ClientMsg.verify|verify} messages.
             * @param message ClientMsg message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IClientMsg, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a ClientMsg message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns ClientMsg
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.ClientMsg;

            /**
             * Decodes a ClientMsg message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns ClientMsg
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.ClientMsg;

            /**
             * Verifies a ClientMsg message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a ClientMsg message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns ClientMsg
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.ClientMsg;

            /**
             * Creates a plain object from a ClientMsg message. Also converts values to other types if specified.
             * @param message ClientMsg
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.ClientMsg, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this ClientMsg to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for ClientMsg
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** LoginType enum. */
        enum LoginType {
            LOGIN_TYPE_NONE = 0,
            LOGIN_TYPE_ACCOUNT = 1
        }

        /** UserStatus enum. */
        enum UserStatus {
            USER_STATUS_NORMAL = 0,
            USER_STATUS_GAME = 1,
            USER_STATUS_ROOM = 2,
            USER_STATUS_LIVE = 3,
            USER_STATUS_GAME_OVER = 4
        }

        /** TeamType enum. */
        enum TeamType {
            TEAM_TYPE_MY = 0,
            TEAM_TYPE_ENEMY = 1
        }

        /** RoomStatus enum. */
        enum RoomStatus {
            ROOM_STATUS_WAITING = 0,
            ROOM_STATUS_MATCHING = 1,
            ROOM_STATUS_LOADING = 2,
            ROOM_STATUS_GAMING = 3,
            ROOM_STATUS_GAME_OVER = 4
        }

        /** MatchType enum. */
        enum MatchType {
            MATCH_TYPE_NORMAL = 0,
            MATCH_TYPE_RANKED = 1,
            MATCH_TYPE_TEAM_ROOM = 2
        }

        /** AttrPromoteType enum. */
        enum AttrPromoteType {
            ATTR_PROMOTE_ATT = 0,
            ATTR_PROMOTE_DEF = 1,
            ATTR_PROMOTE_HP = 2,
            ATTR_PROMOTE_CRI = 3,
            ATTR_PROMOTE_RESU = 4,
            ATTR_PROMOTE_SPEED = 5,
            ATTR_PROMOTE_CD = 6,
            ATTR_PROMOTE_HUI_HP = 7
        }

        /** RankType enum. */
        enum RankType {
            RANK_TYPE_ACTIVE = 0,
            RANK_TYPE_POWER = 1,
            RANK_TYPE_COMBAT = 2
        }

        /** BagHandleType enum. */
        enum BagHandleType {
            BAG_HANDLE_SELL = 0
        }

        /** QueryUserState enum. */
        enum QueryUserState {
            QUERY_STATE_LIVE = 0,
            QUERY_STATE_ONLINE = 1,
            QUERY_STATE_OFFLINE = 2
        }

        /** ChatChannel enum. */
        enum ChatChannel {
            CHAT_CHANNEL_COMP = 0,
            CHAT_CHANNEL_PRIVATE = 1,
            CHAT_CHANNEL_ROOM = 2
        }

        /** ChatRoomType enum. */
        enum ChatRoomType {
            CHAT_ROOM_TYPE_ROOM = 0,
            CHAT_ROOM_TYPE_GAME = 1,
            CHAT_ROOM_TYPE_LIVE = 2
        }

        /** ChatScopeType enum. */
        enum ChatScopeType {
            CHAT_SCOPE_TEAM = 0,
            CHAT_SCOPE_ALL = 1
        }

        /** StatusType enum. */
        enum StatusType {
            STATUS_TYPE_NONE = 0,
            STATUS_TYPE_COIN = 1,
            STATUS_TYPE_EXP = 2,
            STATUS_TYPE_LEVEL = 3,
            STATUS_TYPE_ITEM = 4,
            STATUS_TYPE_ACTIVE_VALUE = 5,
            STATUS_TYPE_FANS_COUNT = 6
        }

        /** StatusAction enum. */
        enum StatusAction {
            STATUS_ACTION_UPDATE = 0,
            STATUS_ACTION_ADD = 1,
            STATUS_ACTION_DELETE = 2
        }

        /** Properties of a HeroInfo. */
        interface IHeroInfo {

            /** HeroInfo heroId */
            heroId?: (number|null);

            /** HeroInfo level */
            level?: (number|null);

            /** HeroInfo exp */
            exp?: (number|null);

            /** HeroInfo levelExp */
            levelExp?: (number|null);

            /** HeroInfo playerId */
            playerId?: (number|Long|null);

            /** HeroInfo att */
            att?: (number|null);

            /** HeroInfo def */
            def?: (number|null);

            /** HeroInfo hp */
            hp?: (number|null);

            /** HeroInfo cri */
            cri?: (number|null);

            /** HeroInfo resu */
            resu?: (number|null);

            /** HeroInfo speed */
            speed?: (number|null);

            /** HeroInfo speedValue */
            speedValue?: (number|null);

            /** HeroInfo cd */
            cd?: (number|null);

            /** HeroInfo huiHp */
            huiHp?: (number|null);

            /** HeroInfo attSpot */
            attSpot?: (number|null);

            /** HeroInfo defSpot */
            defSpot?: (number|null);

            /** HeroInfo hpSpot */
            hpSpot?: (number|null);

            /** HeroInfo criSpot */
            criSpot?: (number|null);

            /** HeroInfo resuSpot */
            resuSpot?: (number|null);

            /** HeroInfo speedSpot */
            speedSpot?: (number|null);

            /** HeroInfo cdSpot */
            cdSpot?: (number|null);

            /** HeroInfo huiHpSpot */
            huiHpSpot?: (number|null);

            /** HeroInfo power */
            power?: (number|null);
        }

        /** Represents a HeroInfo. */
        class HeroInfo implements IHeroInfo {

            /**
             * Constructs a new HeroInfo.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHeroInfo);

            /** HeroInfo heroId. */
            public heroId: number;

            /** HeroInfo level. */
            public level: number;

            /** HeroInfo exp. */
            public exp: number;

            /** HeroInfo levelExp. */
            public levelExp: number;

            /** HeroInfo playerId. */
            public playerId: (number|Long);

            /** HeroInfo att. */
            public att: number;

            /** HeroInfo def. */
            public def: number;

            /** HeroInfo hp. */
            public hp: number;

            /** HeroInfo cri. */
            public cri: number;

            /** HeroInfo resu. */
            public resu: number;

            /** HeroInfo speed. */
            public speed: number;

            /** HeroInfo speedValue. */
            public speedValue: number;

            /** HeroInfo cd. */
            public cd: number;

            /** HeroInfo huiHp. */
            public huiHp: number;

            /** HeroInfo attSpot. */
            public attSpot: number;

            /** HeroInfo defSpot. */
            public defSpot: number;

            /** HeroInfo hpSpot. */
            public hpSpot: number;

            /** HeroInfo criSpot. */
            public criSpot: number;

            /** HeroInfo resuSpot. */
            public resuSpot: number;

            /** HeroInfo speedSpot. */
            public speedSpot: number;

            /** HeroInfo cdSpot. */
            public cdSpot: number;

            /** HeroInfo huiHpSpot. */
            public huiHpSpot: number;

            /** HeroInfo power. */
            public power: number;

            /**
             * Creates a new HeroInfo instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HeroInfo instance
             */
            public static create(properties?: simplegoactor.client.IHeroInfo): simplegoactor.client.HeroInfo;

            /**
             * Encodes the specified HeroInfo message. Does not implicitly {@link simplegoactor.client.HeroInfo.verify|verify} messages.
             * @param message HeroInfo message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHeroInfo, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HeroInfo message, length delimited. Does not implicitly {@link simplegoactor.client.HeroInfo.verify|verify} messages.
             * @param message HeroInfo message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHeroInfo, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HeroInfo message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HeroInfo
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HeroInfo;

            /**
             * Decodes a HeroInfo message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HeroInfo
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HeroInfo;

            /**
             * Verifies a HeroInfo message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HeroInfo message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HeroInfo
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HeroInfo;

            /**
             * Creates a plain object from a HeroInfo message. Also converts values to other types if specified.
             * @param message HeroInfo
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HeroInfo, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HeroInfo to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HeroInfo
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BagItem. */
        interface IBagItem {

            /** BagItem itemId */
            itemId?: (number|null);

            /** BagItem count */
            count?: (number|null);

            /** BagItem type */
            type?: (number|null);

            /** BagItem money */
            money?: (number|null);

            /** BagItem isUse */
            isUse?: (boolean|null);
        }

        /** Represents a BagItem. */
        class BagItem implements IBagItem {

            /**
             * Constructs a new BagItem.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBagItem);

            /** BagItem itemId. */
            public itemId: number;

            /** BagItem count. */
            public count: number;

            /** BagItem type. */
            public type: number;

            /** BagItem money. */
            public money: number;

            /** BagItem isUse. */
            public isUse: boolean;

            /**
             * Creates a new BagItem instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BagItem instance
             */
            public static create(properties?: simplegoactor.client.IBagItem): simplegoactor.client.BagItem;

            /**
             * Encodes the specified BagItem message. Does not implicitly {@link simplegoactor.client.BagItem.verify|verify} messages.
             * @param message BagItem message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBagItem, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BagItem message, length delimited. Does not implicitly {@link simplegoactor.client.BagItem.verify|verify} messages.
             * @param message BagItem message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBagItem, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BagItem message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BagItem
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BagItem;

            /**
             * Decodes a BagItem message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BagItem
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BagItem;

            /**
             * Verifies a BagItem message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BagItem message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BagItem
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BagItem;

            /**
             * Creates a plain object from a BagItem message. Also converts values to other types if specified.
             * @param message BagItem
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BagItem, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BagItem to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BagItem
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a PlayerProfile. */
        interface IPlayerProfile {

            /** PlayerProfile playerId */
            playerId?: (number|Long|null);

            /** PlayerProfile loginName */
            loginName?: (string|null);

            /** PlayerProfile nickname */
            nickname?: (string|null);

            /** PlayerProfile avatar */
            avatar?: (string|null);

            /** PlayerProfile gender */
            gender?: (number|null);

            /** PlayerProfile coin */
            coin?: (number|Long|null);

            /** PlayerProfile selectedHero */
            selectedHero?: (simplegoactor.client.IHeroInfo|null);

            /** PlayerProfile unlockedHeroIds */
            unlockedHeroIds?: (number[]|null);

            /** PlayerProfile bag */
            bag?: (simplegoactor.client.IBagItem[]|null);

            /** PlayerProfile isFollow */
            isFollow?: (boolean|null);

            /** PlayerProfile online */
            online?: (boolean|null);

            /** PlayerProfile fansCount */
            fansCount?: (number|null);

            /** PlayerProfile userStatus */
            userStatus?: (simplegoactor.client.UserStatus|null);

            /** PlayerProfile scoreText */
            scoreText?: (string|null);

            /** PlayerProfile teamType */
            teamType?: (simplegoactor.client.TeamType|null);

            /** PlayerProfile roomNum */
            roomNum?: (number|null);

            /** PlayerProfile todayActiveValue */
            todayActiveValue?: (number|null);

            /** PlayerProfile weekActiveValue */
            weekActiveValue?: (number|null);

            /** PlayerProfile isRobot */
            isRobot?: (boolean|null);
        }

        /** Represents a PlayerProfile. */
        class PlayerProfile implements IPlayerProfile {

            /**
             * Constructs a new PlayerProfile.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IPlayerProfile);

            /** PlayerProfile playerId. */
            public playerId: (number|Long);

            /** PlayerProfile loginName. */
            public loginName: string;

            /** PlayerProfile nickname. */
            public nickname: string;

            /** PlayerProfile avatar. */
            public avatar: string;

            /** PlayerProfile gender. */
            public gender: number;

            /** PlayerProfile coin. */
            public coin: (number|Long);

            /** PlayerProfile selectedHero. */
            public selectedHero?: (simplegoactor.client.IHeroInfo|null);

            /** PlayerProfile unlockedHeroIds. */
            public unlockedHeroIds: number[];

            /** PlayerProfile bag. */
            public bag: simplegoactor.client.IBagItem[];

            /** PlayerProfile isFollow. */
            public isFollow: boolean;

            /** PlayerProfile online. */
            public online: boolean;

            /** PlayerProfile fansCount. */
            public fansCount: number;

            /** PlayerProfile userStatus. */
            public userStatus: simplegoactor.client.UserStatus;

            /** PlayerProfile scoreText. */
            public scoreText: string;

            /** PlayerProfile teamType. */
            public teamType: simplegoactor.client.TeamType;

            /** PlayerProfile roomNum. */
            public roomNum: number;

            /** PlayerProfile todayActiveValue. */
            public todayActiveValue: number;

            /** PlayerProfile weekActiveValue. */
            public weekActiveValue: number;

            /** PlayerProfile isRobot. */
            public isRobot: boolean;

            /**
             * Creates a new PlayerProfile instance using the specified properties.
             * @param [properties] Properties to set
             * @returns PlayerProfile instance
             */
            public static create(properties?: simplegoactor.client.IPlayerProfile): simplegoactor.client.PlayerProfile;

            /**
             * Encodes the specified PlayerProfile message. Does not implicitly {@link simplegoactor.client.PlayerProfile.verify|verify} messages.
             * @param message PlayerProfile message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IPlayerProfile, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified PlayerProfile message, length delimited. Does not implicitly {@link simplegoactor.client.PlayerProfile.verify|verify} messages.
             * @param message PlayerProfile message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IPlayerProfile, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a PlayerProfile message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns PlayerProfile
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.PlayerProfile;

            /**
             * Decodes a PlayerProfile message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns PlayerProfile
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.PlayerProfile;

            /**
             * Verifies a PlayerProfile message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a PlayerProfile message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns PlayerProfile
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.PlayerProfile;

            /**
             * Creates a plain object from a PlayerProfile message. Also converts values to other types if specified.
             * @param message PlayerProfile
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.PlayerProfile, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this PlayerProfile to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for PlayerProfile
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a StatusChange. */
        interface IStatusChange {

            /** StatusChange type */
            type?: (simplegoactor.client.StatusType|null);

            /** StatusChange action */
            action?: (simplegoactor.client.StatusAction|null);

            /** StatusChange id */
            id?: (number|null);

            /** StatusChange value */
            value?: (number|Long|null);
        }

        /** Represents a StatusChange. */
        class StatusChange implements IStatusChange {

            /**
             * Constructs a new StatusChange.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IStatusChange);

            /** StatusChange type. */
            public type: simplegoactor.client.StatusType;

            /** StatusChange action. */
            public action: simplegoactor.client.StatusAction;

            /** StatusChange id. */
            public id: number;

            /** StatusChange value. */
            public value: (number|Long);

            /**
             * Creates a new StatusChange instance using the specified properties.
             * @param [properties] Properties to set
             * @returns StatusChange instance
             */
            public static create(properties?: simplegoactor.client.IStatusChange): simplegoactor.client.StatusChange;

            /**
             * Encodes the specified StatusChange message. Does not implicitly {@link simplegoactor.client.StatusChange.verify|verify} messages.
             * @param message StatusChange message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IStatusChange, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified StatusChange message, length delimited. Does not implicitly {@link simplegoactor.client.StatusChange.verify|verify} messages.
             * @param message StatusChange message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IStatusChange, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a StatusChange message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns StatusChange
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.StatusChange;

            /**
             * Decodes a StatusChange message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns StatusChange
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.StatusChange;

            /**
             * Verifies a StatusChange message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a StatusChange message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns StatusChange
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.StatusChange;

            /**
             * Creates a plain object from a StatusChange message. Also converts values to other types if specified.
             * @param message StatusChange
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.StatusChange, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this StatusChange to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for StatusChange
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BoxRewardInfo. */
        interface IBoxRewardInfo {

            /** BoxRewardInfo boxId */
            boxId?: (number|null);

            /** BoxRewardInfo isReward */
            isReward?: (boolean|null);
        }

        /** Represents a BoxRewardInfo. */
        class BoxRewardInfo implements IBoxRewardInfo {

            /**
             * Constructs a new BoxRewardInfo.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBoxRewardInfo);

            /** BoxRewardInfo boxId. */
            public boxId: number;

            /** BoxRewardInfo isReward. */
            public isReward: boolean;

            /**
             * Creates a new BoxRewardInfo instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BoxRewardInfo instance
             */
            public static create(properties?: simplegoactor.client.IBoxRewardInfo): simplegoactor.client.BoxRewardInfo;

            /**
             * Encodes the specified BoxRewardInfo message. Does not implicitly {@link simplegoactor.client.BoxRewardInfo.verify|verify} messages.
             * @param message BoxRewardInfo message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBoxRewardInfo, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BoxRewardInfo message, length delimited. Does not implicitly {@link simplegoactor.client.BoxRewardInfo.verify|verify} messages.
             * @param message BoxRewardInfo message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBoxRewardInfo, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BoxRewardInfo message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BoxRewardInfo
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BoxRewardInfo;

            /**
             * Decodes a BoxRewardInfo message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BoxRewardInfo
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BoxRewardInfo;

            /**
             * Verifies a BoxRewardInfo message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BoxRewardInfo message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BoxRewardInfo
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BoxRewardInfo;

            /**
             * Creates a plain object from a BoxRewardInfo message. Also converts values to other types if specified.
             * @param message BoxRewardInfo
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BoxRewardInfo, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BoxRewardInfo to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BoxRewardInfo
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RankUserEntry. */
        interface IRankUserEntry {

            /** RankUserEntry playerId */
            playerId?: (number|Long|null);

            /** RankUserEntry heroId */
            heroId?: (number|null);

            /** RankUserEntry rank */
            rank?: (number|null);

            /** RankUserEntry gender */
            gender?: (number|null);

            /** RankUserEntry onlineStatus */
            onlineStatus?: (number|null);

            /** RankUserEntry heroLevel */
            heroLevel?: (number|null);

            /** RankUserEntry heroPower */
            heroPower?: (number|null);

            /** RankUserEntry heroAtt */
            heroAtt?: (number|null);

            /** RankUserEntry heroDef */
            heroDef?: (number|null);

            /** RankUserEntry nickname */
            nickname?: (string|null);

            /** RankUserEntry avatar */
            avatar?: (string|null);

            /** RankUserEntry fansCount */
            fansCount?: (number|null);

            /** RankUserEntry grade */
            grade?: (number|null);

            /** RankUserEntry victoryCount */
            victoryCount?: (number|null);

            /** RankUserEntry fightCount */
            fightCount?: (number|null);

            /** RankUserEntry mvpCount */
            mvpCount?: (number|null);

            /** RankUserEntry activeValue */
            activeValue?: (number|null);
        }

        /** Represents a RankUserEntry. */
        class RankUserEntry implements IRankUserEntry {

            /**
             * Constructs a new RankUserEntry.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRankUserEntry);

            /** RankUserEntry playerId. */
            public playerId: (number|Long);

            /** RankUserEntry heroId. */
            public heroId: number;

            /** RankUserEntry rank. */
            public rank: number;

            /** RankUserEntry gender. */
            public gender: number;

            /** RankUserEntry onlineStatus. */
            public onlineStatus: number;

            /** RankUserEntry heroLevel. */
            public heroLevel: number;

            /** RankUserEntry heroPower. */
            public heroPower: number;

            /** RankUserEntry heroAtt. */
            public heroAtt: number;

            /** RankUserEntry heroDef. */
            public heroDef: number;

            /** RankUserEntry nickname. */
            public nickname: string;

            /** RankUserEntry avatar. */
            public avatar: string;

            /** RankUserEntry fansCount. */
            public fansCount: number;

            /** RankUserEntry grade. */
            public grade: number;

            /** RankUserEntry victoryCount. */
            public victoryCount: number;

            /** RankUserEntry fightCount. */
            public fightCount: number;

            /** RankUserEntry mvpCount. */
            public mvpCount: number;

            /** RankUserEntry activeValue. */
            public activeValue: number;

            /**
             * Creates a new RankUserEntry instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RankUserEntry instance
             */
            public static create(properties?: simplegoactor.client.IRankUserEntry): simplegoactor.client.RankUserEntry;

            /**
             * Encodes the specified RankUserEntry message. Does not implicitly {@link simplegoactor.client.RankUserEntry.verify|verify} messages.
             * @param message RankUserEntry message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRankUserEntry, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RankUserEntry message, length delimited. Does not implicitly {@link simplegoactor.client.RankUserEntry.verify|verify} messages.
             * @param message RankUserEntry message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRankUserEntry, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RankUserEntry message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RankUserEntry
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RankUserEntry;

            /**
             * Decodes a RankUserEntry message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RankUserEntry
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RankUserEntry;

            /**
             * Verifies a RankUserEntry message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RankUserEntry message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RankUserEntry
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RankUserEntry;

            /**
             * Creates a plain object from a RankUserEntry message. Also converts values to other types if specified.
             * @param message RankUserEntry
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RankUserEntry, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RankUserEntry to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RankUserEntry
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of an AuctionItemInfo. */
        interface IAuctionItemInfo {

            /** AuctionItemInfo auctionId */
            auctionId?: (number|Long|null);

            /** AuctionItemInfo sellerId */
            sellerId?: (number|Long|null);

            /** AuctionItemInfo itemId */
            itemId?: (number|null);

            /** AuctionItemInfo count */
            count?: (number|null);

            /** AuctionItemInfo onePrice */
            onePrice?: (number|null);

            /** AuctionItemInfo biddingPrice */
            biddingPrice?: (number|null);

            /** AuctionItemInfo currentPrice */
            currentPrice?: (number|null);

            /** AuctionItemInfo bidderId */
            bidderId?: (number|Long|null);

            /** AuctionItemInfo bidderNickname */
            bidderNickname?: (string|null);

            /** AuctionItemInfo remainingTimeMs */
            remainingTimeMs?: (number|Long|null);
        }

        /** Represents an AuctionItemInfo. */
        class AuctionItemInfo implements IAuctionItemInfo {

            /**
             * Constructs a new AuctionItemInfo.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IAuctionItemInfo);

            /** AuctionItemInfo auctionId. */
            public auctionId: (number|Long);

            /** AuctionItemInfo sellerId. */
            public sellerId: (number|Long);

            /** AuctionItemInfo itemId. */
            public itemId: number;

            /** AuctionItemInfo count. */
            public count: number;

            /** AuctionItemInfo onePrice. */
            public onePrice: number;

            /** AuctionItemInfo biddingPrice. */
            public biddingPrice: number;

            /** AuctionItemInfo currentPrice. */
            public currentPrice: number;

            /** AuctionItemInfo bidderId. */
            public bidderId: (number|Long);

            /** AuctionItemInfo bidderNickname. */
            public bidderNickname: string;

            /** AuctionItemInfo remainingTimeMs. */
            public remainingTimeMs: (number|Long);

            /**
             * Creates a new AuctionItemInfo instance using the specified properties.
             * @param [properties] Properties to set
             * @returns AuctionItemInfo instance
             */
            public static create(properties?: simplegoactor.client.IAuctionItemInfo): simplegoactor.client.AuctionItemInfo;

            /**
             * Encodes the specified AuctionItemInfo message. Does not implicitly {@link simplegoactor.client.AuctionItemInfo.verify|verify} messages.
             * @param message AuctionItemInfo message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IAuctionItemInfo, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified AuctionItemInfo message, length delimited. Does not implicitly {@link simplegoactor.client.AuctionItemInfo.verify|verify} messages.
             * @param message AuctionItemInfo message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IAuctionItemInfo, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes an AuctionItemInfo message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns AuctionItemInfo
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.AuctionItemInfo;

            /**
             * Decodes an AuctionItemInfo message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns AuctionItemInfo
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.AuctionItemInfo;

            /**
             * Verifies an AuctionItemInfo message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates an AuctionItemInfo message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns AuctionItemInfo
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.AuctionItemInfo;

            /**
             * Creates a plain object from an AuctionItemInfo message. Also converts values to other types if specified.
             * @param message AuctionItemInfo
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.AuctionItemInfo, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this AuctionItemInfo to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for AuctionItemInfo
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomMember. */
        interface IRoomMember {

            /** RoomMember playerId */
            playerId?: (number|Long|null);

            /** RoomMember nickname */
            nickname?: (string|null);

            /** RoomMember avatar */
            avatar?: (string|null);

            /** RoomMember heroId */
            heroId?: (number|null);

            /** RoomMember teamType */
            teamType?: (simplegoactor.client.TeamType|null);

            /** RoomMember isRobot */
            isRobot?: (boolean|null);

            /** RoomMember profile */
            profile?: (simplegoactor.client.IPlayerProfile|null);

            /** RoomMember sportsItems */
            sportsItems?: (simplegoactor.client.IBagItem[]|null);
        }

        /** Represents a RoomMember. */
        class RoomMember implements IRoomMember {

            /**
             * Constructs a new RoomMember.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomMember);

            /** RoomMember playerId. */
            public playerId: (number|Long);

            /** RoomMember nickname. */
            public nickname: string;

            /** RoomMember avatar. */
            public avatar: string;

            /** RoomMember heroId. */
            public heroId: number;

            /** RoomMember teamType. */
            public teamType: simplegoactor.client.TeamType;

            /** RoomMember isRobot. */
            public isRobot: boolean;

            /** RoomMember profile. */
            public profile?: (simplegoactor.client.IPlayerProfile|null);

            /** RoomMember sportsItems. */
            public sportsItems: simplegoactor.client.IBagItem[];

            /**
             * Creates a new RoomMember instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomMember instance
             */
            public static create(properties?: simplegoactor.client.IRoomMember): simplegoactor.client.RoomMember;

            /**
             * Encodes the specified RoomMember message. Does not implicitly {@link simplegoactor.client.RoomMember.verify|verify} messages.
             * @param message RoomMember message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomMember, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomMember message, length delimited. Does not implicitly {@link simplegoactor.client.RoomMember.verify|verify} messages.
             * @param message RoomMember message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomMember, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomMember message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomMember
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomMember;

            /**
             * Decodes a RoomMember message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomMember
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomMember;

            /**
             * Verifies a RoomMember message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomMember message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomMember
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomMember;

            /**
             * Creates a plain object from a RoomMember message. Also converts values to other types if specified.
             * @param message RoomMember
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomMember, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomMember to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomMember
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomInfo. */
        interface IRoomInfo {

            /** RoomInfo roomId */
            roomId?: (number|Long|null);

            /** RoomInfo roomUuid */
            roomUuid?: (string|null);

            /** RoomInfo ownerId */
            ownerId?: (number|Long|null);

            /** RoomInfo matchType */
            matchType?: (simplegoactor.client.MatchType|null);

            /** RoomInfo myTeam */
            myTeam?: (simplegoactor.client.IRoomMember[]|null);

            /** RoomInfo enemyTeam */
            enemyTeam?: (simplegoactor.client.IRoomMember[]|null);

            /** RoomInfo roomStatus */
            roomStatus?: (simplegoactor.client.RoomStatus|null);

            /** RoomInfo randomSeed */
            randomSeed?: (number|null);

            /** RoomInfo scoreText */
            scoreText?: (string|null);

            /** RoomInfo gameOverTimeMs */
            gameOverTimeMs?: (number|Long|null);

            /** RoomInfo currentFrame */
            currentFrame?: (number|null);
        }

        /** Represents a RoomInfo. */
        class RoomInfo implements IRoomInfo {

            /**
             * Constructs a new RoomInfo.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomInfo);

            /** RoomInfo roomId. */
            public roomId: (number|Long);

            /** RoomInfo roomUuid. */
            public roomUuid: string;

            /** RoomInfo ownerId. */
            public ownerId: (number|Long);

            /** RoomInfo matchType. */
            public matchType: simplegoactor.client.MatchType;

            /** RoomInfo myTeam. */
            public myTeam: simplegoactor.client.IRoomMember[];

            /** RoomInfo enemyTeam. */
            public enemyTeam: simplegoactor.client.IRoomMember[];

            /** RoomInfo roomStatus. */
            public roomStatus: simplegoactor.client.RoomStatus;

            /** RoomInfo randomSeed. */
            public randomSeed: number;

            /** RoomInfo scoreText. */
            public scoreText: string;

            /** RoomInfo gameOverTimeMs. */
            public gameOverTimeMs: (number|Long);

            /** RoomInfo currentFrame. */
            public currentFrame: number;

            /**
             * Creates a new RoomInfo instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomInfo instance
             */
            public static create(properties?: simplegoactor.client.IRoomInfo): simplegoactor.client.RoomInfo;

            /**
             * Encodes the specified RoomInfo message. Does not implicitly {@link simplegoactor.client.RoomInfo.verify|verify} messages.
             * @param message RoomInfo message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomInfo, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomInfo message, length delimited. Does not implicitly {@link simplegoactor.client.RoomInfo.verify|verify} messages.
             * @param message RoomInfo message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomInfo, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomInfo message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomInfo
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomInfo;

            /**
             * Decodes a RoomInfo message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomInfo
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomInfo;

            /**
             * Verifies a RoomInfo message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomInfo message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomInfo
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomInfo;

            /**
             * Creates a plain object from a RoomInfo message. Also converts values to other types if specified.
             * @param message RoomInfo
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomInfo, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomInfo to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomInfo
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a ChatMessage. */
        interface IChatMessage {

            /** ChatMessage channel */
            channel?: (simplegoactor.client.ChatChannel|null);

            /** ChatMessage fromId */
            fromId?: (number|Long|null);

            /** ChatMessage fromName */
            fromName?: (string|null);

            /** ChatMessage fromLevel */
            fromLevel?: (number|null);

            /** ChatMessage fromHeroId */
            fromHeroId?: (number|null);

            /** ChatMessage toId */
            toId?: (number|Long|null);

            /** ChatMessage toName */
            toName?: (string|null);

            /** ChatMessage toLevel */
            toLevel?: (number|null);

            /** ChatMessage toHeroId */
            toHeroId?: (number|null);

            /** ChatMessage content */
            content?: (string|null);

            /** ChatMessage timeSec */
            timeSec?: (number|Long|null);

            /** ChatMessage chatRoomType */
            chatRoomType?: (simplegoactor.client.ChatRoomType|null);

            /** ChatMessage liveHostPlayerId */
            liveHostPlayerId?: (number|Long|null);

            /** ChatMessage scopeType */
            scopeType?: (simplegoactor.client.ChatScopeType|null);
        }

        /** Represents a ChatMessage. */
        class ChatMessage implements IChatMessage {

            /**
             * Constructs a new ChatMessage.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IChatMessage);

            /** ChatMessage channel. */
            public channel: simplegoactor.client.ChatChannel;

            /** ChatMessage fromId. */
            public fromId: (number|Long);

            /** ChatMessage fromName. */
            public fromName: string;

            /** ChatMessage fromLevel. */
            public fromLevel: number;

            /** ChatMessage fromHeroId. */
            public fromHeroId: number;

            /** ChatMessage toId. */
            public toId: (number|Long);

            /** ChatMessage toName. */
            public toName: string;

            /** ChatMessage toLevel. */
            public toLevel: number;

            /** ChatMessage toHeroId. */
            public toHeroId: number;

            /** ChatMessage content. */
            public content: string;

            /** ChatMessage timeSec. */
            public timeSec: (number|Long);

            /** ChatMessage chatRoomType. */
            public chatRoomType: simplegoactor.client.ChatRoomType;

            /** ChatMessage liveHostPlayerId. */
            public liveHostPlayerId: (number|Long);

            /** ChatMessage scopeType. */
            public scopeType: simplegoactor.client.ChatScopeType;

            /**
             * Creates a new ChatMessage instance using the specified properties.
             * @param [properties] Properties to set
             * @returns ChatMessage instance
             */
            public static create(properties?: simplegoactor.client.IChatMessage): simplegoactor.client.ChatMessage;

            /**
             * Encodes the specified ChatMessage message. Does not implicitly {@link simplegoactor.client.ChatMessage.verify|verify} messages.
             * @param message ChatMessage message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IChatMessage, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified ChatMessage message, length delimited. Does not implicitly {@link simplegoactor.client.ChatMessage.verify|verify} messages.
             * @param message ChatMessage message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IChatMessage, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a ChatMessage message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns ChatMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.ChatMessage;

            /**
             * Decodes a ChatMessage message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns ChatMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.ChatMessage;

            /**
             * Verifies a ChatMessage message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a ChatMessage message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns ChatMessage
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.ChatMessage;

            /**
             * Creates a plain object from a ChatMessage message. Also converts values to other types if specified.
             * @param message ChatMessage
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.ChatMessage, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this ChatMessage to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for ChatMessage
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a HistoryRecordSummary. */
        interface IHistoryRecordSummary {

            /** HistoryRecordSummary battleId */
            battleId?: (number|Long|null);

            /** HistoryRecordSummary playerId */
            playerId?: (number|Long|null);

            /** HistoryRecordSummary heroId */
            heroId?: (number|null);

            /** HistoryRecordSummary timeText */
            timeText?: (string|null);

            /** HistoryRecordSummary level */
            level?: (number|null);

            /** HistoryRecordSummary att */
            att?: (string|null);

            /** HistoryRecordSummary def */
            def?: (string|null);

            /** HistoryRecordSummary kills */
            kills?: (number|null);

            /** HistoryRecordSummary deaths */
            deaths?: (number|null);

            /** HistoryRecordSummary assists */
            assists?: (number|null);

            /** HistoryRecordSummary isMvp */
            isMvp?: (boolean|null);

            /** HistoryRecordSummary score */
            score?: (string|null);

            /** HistoryRecordSummary isVictory */
            isVictory?: (boolean|null);
        }

        /** Represents a HistoryRecordSummary. */
        class HistoryRecordSummary implements IHistoryRecordSummary {

            /**
             * Constructs a new HistoryRecordSummary.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHistoryRecordSummary);

            /** HistoryRecordSummary battleId. */
            public battleId: (number|Long);

            /** HistoryRecordSummary playerId. */
            public playerId: (number|Long);

            /** HistoryRecordSummary heroId. */
            public heroId: number;

            /** HistoryRecordSummary timeText. */
            public timeText: string;

            /** HistoryRecordSummary level. */
            public level: number;

            /** HistoryRecordSummary att. */
            public att: string;

            /** HistoryRecordSummary def. */
            public def: string;

            /** HistoryRecordSummary kills. */
            public kills: number;

            /** HistoryRecordSummary deaths. */
            public deaths: number;

            /** HistoryRecordSummary assists. */
            public assists: number;

            /** HistoryRecordSummary isMvp. */
            public isMvp: boolean;

            /** HistoryRecordSummary score. */
            public score: string;

            /** HistoryRecordSummary isVictory. */
            public isVictory: boolean;

            /**
             * Creates a new HistoryRecordSummary instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HistoryRecordSummary instance
             */
            public static create(properties?: simplegoactor.client.IHistoryRecordSummary): simplegoactor.client.HistoryRecordSummary;

            /**
             * Encodes the specified HistoryRecordSummary message. Does not implicitly {@link simplegoactor.client.HistoryRecordSummary.verify|verify} messages.
             * @param message HistoryRecordSummary message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHistoryRecordSummary, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HistoryRecordSummary message, length delimited. Does not implicitly {@link simplegoactor.client.HistoryRecordSummary.verify|verify} messages.
             * @param message HistoryRecordSummary message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHistoryRecordSummary, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HistoryRecordSummary message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HistoryRecordSummary
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HistoryRecordSummary;

            /**
             * Decodes a HistoryRecordSummary message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HistoryRecordSummary
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HistoryRecordSummary;

            /**
             * Verifies a HistoryRecordSummary message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HistoryRecordSummary message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HistoryRecordSummary
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HistoryRecordSummary;

            /**
             * Creates a plain object from a HistoryRecordSummary message. Also converts values to other types if specified.
             * @param message HistoryRecordSummary
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HistoryRecordSummary, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HistoryRecordSummary to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HistoryRecordSummary
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a HeartReq. */
        interface IHeartReq {

            /** HeartReq clientTimeMs */
            clientTimeMs?: (number|Long|null);
        }

        /** Represents a HeartReq. */
        class HeartReq implements IHeartReq {

            /**
             * Constructs a new HeartReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHeartReq);

            /** HeartReq clientTimeMs. */
            public clientTimeMs: (number|Long);

            /**
             * Creates a new HeartReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HeartReq instance
             */
            public static create(properties?: simplegoactor.client.IHeartReq): simplegoactor.client.HeartReq;

            /**
             * Encodes the specified HeartReq message. Does not implicitly {@link simplegoactor.client.HeartReq.verify|verify} messages.
             * @param message HeartReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHeartReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HeartReq message, length delimited. Does not implicitly {@link simplegoactor.client.HeartReq.verify|verify} messages.
             * @param message HeartReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHeartReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HeartReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HeartReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HeartReq;

            /**
             * Decodes a HeartReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HeartReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HeartReq;

            /**
             * Verifies a HeartReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HeartReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HeartReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HeartReq;

            /**
             * Creates a plain object from a HeartReq message. Also converts values to other types if specified.
             * @param message HeartReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HeartReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HeartReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HeartReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a HeartResp. */
        interface IHeartResp {

            /** HeartResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** HeartResp serverTimeMs */
            serverTimeMs?: (number|Long|null);

            /** HeartResp liveFansCount */
            liveFansCount?: (number|null);
        }

        /** Represents a HeartResp. */
        class HeartResp implements IHeartResp {

            /**
             * Constructs a new HeartResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHeartResp);

            /** HeartResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** HeartResp serverTimeMs. */
            public serverTimeMs: (number|Long);

            /** HeartResp liveFansCount. */
            public liveFansCount: number;

            /**
             * Creates a new HeartResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HeartResp instance
             */
            public static create(properties?: simplegoactor.client.IHeartResp): simplegoactor.client.HeartResp;

            /**
             * Encodes the specified HeartResp message. Does not implicitly {@link simplegoactor.client.HeartResp.verify|verify} messages.
             * @param message HeartResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHeartResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HeartResp message, length delimited. Does not implicitly {@link simplegoactor.client.HeartResp.verify|verify} messages.
             * @param message HeartResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHeartResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HeartResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HeartResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HeartResp;

            /**
             * Decodes a HeartResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HeartResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HeartResp;

            /**
             * Verifies a HeartResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HeartResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HeartResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HeartResp;

            /**
             * Creates a plain object from a HeartResp message. Also converts values to other types if specified.
             * @param message HeartResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HeartResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HeartResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HeartResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a PlayerLoginReq. */
        interface IPlayerLoginReq {

            /** PlayerLoginReq loginType */
            loginType?: (simplegoactor.client.LoginType|null);

            /** PlayerLoginReq loginName */
            loginName?: (string|null);

            /** PlayerLoginReq token */
            token?: (string|null);
        }

        /** Represents a PlayerLoginReq. */
        class PlayerLoginReq implements IPlayerLoginReq {

            /**
             * Constructs a new PlayerLoginReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IPlayerLoginReq);

            /** PlayerLoginReq loginType. */
            public loginType: simplegoactor.client.LoginType;

            /** PlayerLoginReq loginName. */
            public loginName: string;

            /** PlayerLoginReq token. */
            public token: string;

            /**
             * Creates a new PlayerLoginReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns PlayerLoginReq instance
             */
            public static create(properties?: simplegoactor.client.IPlayerLoginReq): simplegoactor.client.PlayerLoginReq;

            /**
             * Encodes the specified PlayerLoginReq message. Does not implicitly {@link simplegoactor.client.PlayerLoginReq.verify|verify} messages.
             * @param message PlayerLoginReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IPlayerLoginReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified PlayerLoginReq message, length delimited. Does not implicitly {@link simplegoactor.client.PlayerLoginReq.verify|verify} messages.
             * @param message PlayerLoginReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IPlayerLoginReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a PlayerLoginReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns PlayerLoginReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.PlayerLoginReq;

            /**
             * Decodes a PlayerLoginReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns PlayerLoginReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.PlayerLoginReq;

            /**
             * Verifies a PlayerLoginReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a PlayerLoginReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns PlayerLoginReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.PlayerLoginReq;

            /**
             * Creates a plain object from a PlayerLoginReq message. Also converts values to other types if specified.
             * @param message PlayerLoginReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.PlayerLoginReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this PlayerLoginReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for PlayerLoginReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a PlayerLoginResp. */
        interface IPlayerLoginResp {

            /** PlayerLoginResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** PlayerLoginResp profile */
            profile?: (simplegoactor.client.IPlayerProfile|null);

            /** PlayerLoginResp rewardFreeCoinList */
            rewardFreeCoinList?: (number[]|null);

            /** PlayerLoginResp signInDays */
            signInDays?: (number[]|null);

            /** PlayerLoginResp drawIndexList */
            drawIndexList?: (number[]|null);

            /** PlayerLoginResp dailyTaskList */
            dailyTaskList?: (number[]|null);

            /** PlayerLoginResp dailyBoxRewardList */
            dailyBoxRewardList?: (simplegoactor.client.IBoxRewardInfo[]|null);

            /** PlayerLoginResp topActiveRanks */
            topActiveRanks?: (simplegoactor.client.IRankUserEntry[]|null);

            /** PlayerLoginResp activeRoomId */
            activeRoomId?: (number|Long|null);

            /** PlayerLoginResp serverTimeMs */
            serverTimeMs?: (number|Long|null);
        }

        /** Represents a PlayerLoginResp. */
        class PlayerLoginResp implements IPlayerLoginResp {

            /**
             * Constructs a new PlayerLoginResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IPlayerLoginResp);

            /** PlayerLoginResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** PlayerLoginResp profile. */
            public profile?: (simplegoactor.client.IPlayerProfile|null);

            /** PlayerLoginResp rewardFreeCoinList. */
            public rewardFreeCoinList: number[];

            /** PlayerLoginResp signInDays. */
            public signInDays: number[];

            /** PlayerLoginResp drawIndexList. */
            public drawIndexList: number[];

            /** PlayerLoginResp dailyTaskList. */
            public dailyTaskList: number[];

            /** PlayerLoginResp dailyBoxRewardList. */
            public dailyBoxRewardList: simplegoactor.client.IBoxRewardInfo[];

            /** PlayerLoginResp topActiveRanks. */
            public topActiveRanks: simplegoactor.client.IRankUserEntry[];

            /** PlayerLoginResp activeRoomId. */
            public activeRoomId: (number|Long);

            /** PlayerLoginResp serverTimeMs. */
            public serverTimeMs: (number|Long);

            /**
             * Creates a new PlayerLoginResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns PlayerLoginResp instance
             */
            public static create(properties?: simplegoactor.client.IPlayerLoginResp): simplegoactor.client.PlayerLoginResp;

            /**
             * Encodes the specified PlayerLoginResp message. Does not implicitly {@link simplegoactor.client.PlayerLoginResp.verify|verify} messages.
             * @param message PlayerLoginResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IPlayerLoginResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified PlayerLoginResp message, length delimited. Does not implicitly {@link simplegoactor.client.PlayerLoginResp.verify|verify} messages.
             * @param message PlayerLoginResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IPlayerLoginResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a PlayerLoginResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns PlayerLoginResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.PlayerLoginResp;

            /**
             * Decodes a PlayerLoginResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns PlayerLoginResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.PlayerLoginResp;

            /**
             * Verifies a PlayerLoginResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a PlayerLoginResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns PlayerLoginResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.PlayerLoginResp;

            /**
             * Creates a plain object from a PlayerLoginResp message. Also converts values to other types if specified.
             * @param message PlayerLoginResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.PlayerLoginResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this PlayerLoginResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for PlayerLoginResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of an UpdateProfileReq. */
        interface IUpdateProfileReq {

            /** UpdateProfileReq nickname */
            nickname?: (string|null);

            /** UpdateProfileReq avatar */
            avatar?: (string|null);

            /** UpdateProfileReq gender */
            gender?: (number|null);
        }

        /** Represents an UpdateProfileReq. */
        class UpdateProfileReq implements IUpdateProfileReq {

            /**
             * Constructs a new UpdateProfileReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IUpdateProfileReq);

            /** UpdateProfileReq nickname. */
            public nickname: string;

            /** UpdateProfileReq avatar. */
            public avatar: string;

            /** UpdateProfileReq gender. */
            public gender: number;

            /**
             * Creates a new UpdateProfileReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns UpdateProfileReq instance
             */
            public static create(properties?: simplegoactor.client.IUpdateProfileReq): simplegoactor.client.UpdateProfileReq;

            /**
             * Encodes the specified UpdateProfileReq message. Does not implicitly {@link simplegoactor.client.UpdateProfileReq.verify|verify} messages.
             * @param message UpdateProfileReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IUpdateProfileReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified UpdateProfileReq message, length delimited. Does not implicitly {@link simplegoactor.client.UpdateProfileReq.verify|verify} messages.
             * @param message UpdateProfileReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IUpdateProfileReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes an UpdateProfileReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns UpdateProfileReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.UpdateProfileReq;

            /**
             * Decodes an UpdateProfileReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns UpdateProfileReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.UpdateProfileReq;

            /**
             * Verifies an UpdateProfileReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates an UpdateProfileReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns UpdateProfileReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.UpdateProfileReq;

            /**
             * Creates a plain object from an UpdateProfileReq message. Also converts values to other types if specified.
             * @param message UpdateProfileReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.UpdateProfileReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this UpdateProfileReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for UpdateProfileReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of an UpdateProfileResp. */
        interface IUpdateProfileResp {

            /** UpdateProfileResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** UpdateProfileResp nickname */
            nickname?: (string|null);

            /** UpdateProfileResp avatar */
            avatar?: (string|null);

            /** UpdateProfileResp gender */
            gender?: (number|null);
        }

        /** Represents an UpdateProfileResp. */
        class UpdateProfileResp implements IUpdateProfileResp {

            /**
             * Constructs a new UpdateProfileResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IUpdateProfileResp);

            /** UpdateProfileResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** UpdateProfileResp nickname. */
            public nickname: string;

            /** UpdateProfileResp avatar. */
            public avatar: string;

            /** UpdateProfileResp gender. */
            public gender: number;

            /**
             * Creates a new UpdateProfileResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns UpdateProfileResp instance
             */
            public static create(properties?: simplegoactor.client.IUpdateProfileResp): simplegoactor.client.UpdateProfileResp;

            /**
             * Encodes the specified UpdateProfileResp message. Does not implicitly {@link simplegoactor.client.UpdateProfileResp.verify|verify} messages.
             * @param message UpdateProfileResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IUpdateProfileResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified UpdateProfileResp message, length delimited. Does not implicitly {@link simplegoactor.client.UpdateProfileResp.verify|verify} messages.
             * @param message UpdateProfileResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IUpdateProfileResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes an UpdateProfileResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns UpdateProfileResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.UpdateProfileResp;

            /**
             * Decodes an UpdateProfileResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns UpdateProfileResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.UpdateProfileResp;

            /**
             * Verifies an UpdateProfileResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates an UpdateProfileResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns UpdateProfileResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.UpdateProfileResp;

            /**
             * Creates a plain object from an UpdateProfileResp message. Also converts values to other types if specified.
             * @param message UpdateProfileResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.UpdateProfileResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this UpdateProfileResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for UpdateProfileResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a StatusNotifyPush. */
        interface IStatusNotifyPush {

            /** StatusNotifyPush changes */
            changes?: (simplegoactor.client.IStatusChange[]|null);
        }

        /** Represents a StatusNotifyPush. */
        class StatusNotifyPush implements IStatusNotifyPush {

            /**
             * Constructs a new StatusNotifyPush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IStatusNotifyPush);

            /** StatusNotifyPush changes. */
            public changes: simplegoactor.client.IStatusChange[];

            /**
             * Creates a new StatusNotifyPush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns StatusNotifyPush instance
             */
            public static create(properties?: simplegoactor.client.IStatusNotifyPush): simplegoactor.client.StatusNotifyPush;

            /**
             * Encodes the specified StatusNotifyPush message. Does not implicitly {@link simplegoactor.client.StatusNotifyPush.verify|verify} messages.
             * @param message StatusNotifyPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IStatusNotifyPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified StatusNotifyPush message, length delimited. Does not implicitly {@link simplegoactor.client.StatusNotifyPush.verify|verify} messages.
             * @param message StatusNotifyPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IStatusNotifyPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a StatusNotifyPush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns StatusNotifyPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.StatusNotifyPush;

            /**
             * Decodes a StatusNotifyPush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns StatusNotifyPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.StatusNotifyPush;

            /**
             * Verifies a StatusNotifyPush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a StatusNotifyPush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns StatusNotifyPush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.StatusNotifyPush;

            /**
             * Creates a plain object from a StatusNotifyPush message. Also converts values to other types if specified.
             * @param message StatusNotifyPush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.StatusNotifyPush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this StatusNotifyPush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for StatusNotifyPush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a TipsPush. */
        interface ITipsPush {

            /** TipsPush tipsType */
            tipsType?: (number|null);

            /** TipsPush content */
            content?: (string|null);

            /** TipsPush tipsWorkType */
            tipsWorkType?: (number|null);
        }

        /** Represents a TipsPush. */
        class TipsPush implements ITipsPush {

            /**
             * Constructs a new TipsPush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.ITipsPush);

            /** TipsPush tipsType. */
            public tipsType: number;

            /** TipsPush content. */
            public content: string;

            /** TipsPush tipsWorkType. */
            public tipsWorkType: number;

            /**
             * Creates a new TipsPush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns TipsPush instance
             */
            public static create(properties?: simplegoactor.client.ITipsPush): simplegoactor.client.TipsPush;

            /**
             * Encodes the specified TipsPush message. Does not implicitly {@link simplegoactor.client.TipsPush.verify|verify} messages.
             * @param message TipsPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.ITipsPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified TipsPush message, length delimited. Does not implicitly {@link simplegoactor.client.TipsPush.verify|verify} messages.
             * @param message TipsPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.ITipsPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a TipsPush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns TipsPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.TipsPush;

            /**
             * Decodes a TipsPush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns TipsPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.TipsPush;

            /**
             * Verifies a TipsPush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a TipsPush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns TipsPush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.TipsPush;

            /**
             * Creates a plain object from a TipsPush message. Also converts values to other types if specified.
             * @param message TipsPush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.TipsPush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this TipsPush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for TipsPush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of an AccountKickedPush. */
        interface IAccountKickedPush {

            /** AccountKickedPush reason */
            reason?: (simplegoactor.client.LogoutReason|null);

            /** AccountKickedPush message */
            message?: (string|null);
        }

        /** Represents an AccountKickedPush. */
        class AccountKickedPush implements IAccountKickedPush {

            /**
             * Constructs a new AccountKickedPush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IAccountKickedPush);

            /** AccountKickedPush reason. */
            public reason: simplegoactor.client.LogoutReason;

            /** AccountKickedPush message. */
            public message: string;

            /**
             * Creates a new AccountKickedPush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns AccountKickedPush instance
             */
            public static create(properties?: simplegoactor.client.IAccountKickedPush): simplegoactor.client.AccountKickedPush;

            /**
             * Encodes the specified AccountKickedPush message. Does not implicitly {@link simplegoactor.client.AccountKickedPush.verify|verify} messages.
             * @param message AccountKickedPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IAccountKickedPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified AccountKickedPush message, length delimited. Does not implicitly {@link simplegoactor.client.AccountKickedPush.verify|verify} messages.
             * @param message AccountKickedPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IAccountKickedPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes an AccountKickedPush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns AccountKickedPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.AccountKickedPush;

            /**
             * Decodes an AccountKickedPush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns AccountKickedPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.AccountKickedPush;

            /**
             * Verifies an AccountKickedPush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates an AccountKickedPush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns AccountKickedPush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.AccountKickedPush;

            /**
             * Creates a plain object from an AccountKickedPush message. Also converts values to other types if specified.
             * @param message AccountKickedPush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.AccountKickedPush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this AccountKickedPush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for AccountKickedPush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a ClockSyncPush. */
        interface IClockSyncPush {

            /** ClockSyncPush serverTimeMs */
            serverTimeMs?: (number|Long|null);

            /** ClockSyncPush offsetMs */
            offsetMs?: (number|Long|null);
        }

        /** Represents a ClockSyncPush. */
        class ClockSyncPush implements IClockSyncPush {

            /**
             * Constructs a new ClockSyncPush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IClockSyncPush);

            /** ClockSyncPush serverTimeMs. */
            public serverTimeMs: (number|Long);

            /** ClockSyncPush offsetMs. */
            public offsetMs: (number|Long);

            /**
             * Creates a new ClockSyncPush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns ClockSyncPush instance
             */
            public static create(properties?: simplegoactor.client.IClockSyncPush): simplegoactor.client.ClockSyncPush;

            /**
             * Encodes the specified ClockSyncPush message. Does not implicitly {@link simplegoactor.client.ClockSyncPush.verify|verify} messages.
             * @param message ClockSyncPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IClockSyncPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified ClockSyncPush message, length delimited. Does not implicitly {@link simplegoactor.client.ClockSyncPush.verify|verify} messages.
             * @param message ClockSyncPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IClockSyncPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a ClockSyncPush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns ClockSyncPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.ClockSyncPush;

            /**
             * Decodes a ClockSyncPush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns ClockSyncPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.ClockSyncPush;

            /**
             * Verifies a ClockSyncPush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a ClockSyncPush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns ClockSyncPush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.ClockSyncPush;

            /**
             * Creates a plain object from a ClockSyncPush message. Also converts values to other types if specified.
             * @param message ClockSyncPush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.ClockSyncPush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this ClockSyncPush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for ClockSyncPush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** LogoutReason enum. */
        enum LogoutReason {
            LOGOUT_REASON_NONE = 0,
            LOGOUT_OTHER_LOGIN = 1,
            LOGOUT_SERVER_SHUTDOWN = 2,
            LOGOUT_HEARTBEAT_TIMEOUT = 3,
            LOGOUT_ADMIN_KICK = 4
        }

        /** Properties of a HeroUnlockReq. */
        interface IHeroUnlockReq {

            /** HeroUnlockReq heroId */
            heroId?: (number|null);
        }

        /** Represents a HeroUnlockReq. */
        class HeroUnlockReq implements IHeroUnlockReq {

            /**
             * Constructs a new HeroUnlockReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHeroUnlockReq);

            /** HeroUnlockReq heroId. */
            public heroId: number;

            /**
             * Creates a new HeroUnlockReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HeroUnlockReq instance
             */
            public static create(properties?: simplegoactor.client.IHeroUnlockReq): simplegoactor.client.HeroUnlockReq;

            /**
             * Encodes the specified HeroUnlockReq message. Does not implicitly {@link simplegoactor.client.HeroUnlockReq.verify|verify} messages.
             * @param message HeroUnlockReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHeroUnlockReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HeroUnlockReq message, length delimited. Does not implicitly {@link simplegoactor.client.HeroUnlockReq.verify|verify} messages.
             * @param message HeroUnlockReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHeroUnlockReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HeroUnlockReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HeroUnlockReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HeroUnlockReq;

            /**
             * Decodes a HeroUnlockReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HeroUnlockReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HeroUnlockReq;

            /**
             * Verifies a HeroUnlockReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HeroUnlockReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HeroUnlockReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HeroUnlockReq;

            /**
             * Creates a plain object from a HeroUnlockReq message. Also converts values to other types if specified.
             * @param message HeroUnlockReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HeroUnlockReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HeroUnlockReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HeroUnlockReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a HeroUnlockResp. */
        interface IHeroUnlockResp {

            /** HeroUnlockResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** HeroUnlockResp heroId */
            heroId?: (number|null);

            /** HeroUnlockResp hero */
            hero?: (simplegoactor.client.IHeroInfo|null);
        }

        /** Represents a HeroUnlockResp. */
        class HeroUnlockResp implements IHeroUnlockResp {

            /**
             * Constructs a new HeroUnlockResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHeroUnlockResp);

            /** HeroUnlockResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** HeroUnlockResp heroId. */
            public heroId: number;

            /** HeroUnlockResp hero. */
            public hero?: (simplegoactor.client.IHeroInfo|null);

            /**
             * Creates a new HeroUnlockResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HeroUnlockResp instance
             */
            public static create(properties?: simplegoactor.client.IHeroUnlockResp): simplegoactor.client.HeroUnlockResp;

            /**
             * Encodes the specified HeroUnlockResp message. Does not implicitly {@link simplegoactor.client.HeroUnlockResp.verify|verify} messages.
             * @param message HeroUnlockResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHeroUnlockResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HeroUnlockResp message, length delimited. Does not implicitly {@link simplegoactor.client.HeroUnlockResp.verify|verify} messages.
             * @param message HeroUnlockResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHeroUnlockResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HeroUnlockResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HeroUnlockResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HeroUnlockResp;

            /**
             * Decodes a HeroUnlockResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HeroUnlockResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HeroUnlockResp;

            /**
             * Verifies a HeroUnlockResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HeroUnlockResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HeroUnlockResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HeroUnlockResp;

            /**
             * Creates a plain object from a HeroUnlockResp message. Also converts values to other types if specified.
             * @param message HeroUnlockResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HeroUnlockResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HeroUnlockResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HeroUnlockResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a HeroSwitchReq. */
        interface IHeroSwitchReq {

            /** HeroSwitchReq heroId */
            heroId?: (number|null);
        }

        /** Represents a HeroSwitchReq. */
        class HeroSwitchReq implements IHeroSwitchReq {

            /**
             * Constructs a new HeroSwitchReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHeroSwitchReq);

            /** HeroSwitchReq heroId. */
            public heroId: number;

            /**
             * Creates a new HeroSwitchReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HeroSwitchReq instance
             */
            public static create(properties?: simplegoactor.client.IHeroSwitchReq): simplegoactor.client.HeroSwitchReq;

            /**
             * Encodes the specified HeroSwitchReq message. Does not implicitly {@link simplegoactor.client.HeroSwitchReq.verify|verify} messages.
             * @param message HeroSwitchReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHeroSwitchReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HeroSwitchReq message, length delimited. Does not implicitly {@link simplegoactor.client.HeroSwitchReq.verify|verify} messages.
             * @param message HeroSwitchReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHeroSwitchReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HeroSwitchReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HeroSwitchReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HeroSwitchReq;

            /**
             * Decodes a HeroSwitchReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HeroSwitchReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HeroSwitchReq;

            /**
             * Verifies a HeroSwitchReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HeroSwitchReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HeroSwitchReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HeroSwitchReq;

            /**
             * Creates a plain object from a HeroSwitchReq message. Also converts values to other types if specified.
             * @param message HeroSwitchReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HeroSwitchReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HeroSwitchReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HeroSwitchReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a HeroSwitchResp. */
        interface IHeroSwitchResp {

            /** HeroSwitchResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** HeroSwitchResp hero */
            hero?: (simplegoactor.client.IHeroInfo|null);
        }

        /** Represents a HeroSwitchResp. */
        class HeroSwitchResp implements IHeroSwitchResp {

            /**
             * Constructs a new HeroSwitchResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHeroSwitchResp);

            /** HeroSwitchResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** HeroSwitchResp hero. */
            public hero?: (simplegoactor.client.IHeroInfo|null);

            /**
             * Creates a new HeroSwitchResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HeroSwitchResp instance
             */
            public static create(properties?: simplegoactor.client.IHeroSwitchResp): simplegoactor.client.HeroSwitchResp;

            /**
             * Encodes the specified HeroSwitchResp message. Does not implicitly {@link simplegoactor.client.HeroSwitchResp.verify|verify} messages.
             * @param message HeroSwitchResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHeroSwitchResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HeroSwitchResp message, length delimited. Does not implicitly {@link simplegoactor.client.HeroSwitchResp.verify|verify} messages.
             * @param message HeroSwitchResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHeroSwitchResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HeroSwitchResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HeroSwitchResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HeroSwitchResp;

            /**
             * Decodes a HeroSwitchResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HeroSwitchResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HeroSwitchResp;

            /**
             * Verifies a HeroSwitchResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HeroSwitchResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HeroSwitchResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HeroSwitchResp;

            /**
             * Creates a plain object from a HeroSwitchResp message. Also converts values to other types if specified.
             * @param message HeroSwitchResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HeroSwitchResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HeroSwitchResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HeroSwitchResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a HeroDetailReq. */
        interface IHeroDetailReq {

            /** HeroDetailReq targetPlayerId */
            targetPlayerId?: (number|Long|null);

            /** HeroDetailReq heroId */
            heroId?: (number|null);
        }

        /** Represents a HeroDetailReq. */
        class HeroDetailReq implements IHeroDetailReq {

            /**
             * Constructs a new HeroDetailReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHeroDetailReq);

            /** HeroDetailReq targetPlayerId. */
            public targetPlayerId: (number|Long);

            /** HeroDetailReq heroId. */
            public heroId: number;

            /**
             * Creates a new HeroDetailReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HeroDetailReq instance
             */
            public static create(properties?: simplegoactor.client.IHeroDetailReq): simplegoactor.client.HeroDetailReq;

            /**
             * Encodes the specified HeroDetailReq message. Does not implicitly {@link simplegoactor.client.HeroDetailReq.verify|verify} messages.
             * @param message HeroDetailReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHeroDetailReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HeroDetailReq message, length delimited. Does not implicitly {@link simplegoactor.client.HeroDetailReq.verify|verify} messages.
             * @param message HeroDetailReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHeroDetailReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HeroDetailReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HeroDetailReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HeroDetailReq;

            /**
             * Decodes a HeroDetailReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HeroDetailReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HeroDetailReq;

            /**
             * Verifies a HeroDetailReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HeroDetailReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HeroDetailReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HeroDetailReq;

            /**
             * Creates a plain object from a HeroDetailReq message. Also converts values to other types if specified.
             * @param message HeroDetailReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HeroDetailReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HeroDetailReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HeroDetailReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a HeroDetailResp. */
        interface IHeroDetailResp {

            /** HeroDetailResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** HeroDetailResp profile */
            profile?: (simplegoactor.client.IPlayerProfile|null);
        }

        /** Represents a HeroDetailResp. */
        class HeroDetailResp implements IHeroDetailResp {

            /**
             * Constructs a new HeroDetailResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHeroDetailResp);

            /** HeroDetailResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** HeroDetailResp profile. */
            public profile?: (simplegoactor.client.IPlayerProfile|null);

            /**
             * Creates a new HeroDetailResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HeroDetailResp instance
             */
            public static create(properties?: simplegoactor.client.IHeroDetailResp): simplegoactor.client.HeroDetailResp;

            /**
             * Encodes the specified HeroDetailResp message. Does not implicitly {@link simplegoactor.client.HeroDetailResp.verify|verify} messages.
             * @param message HeroDetailResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHeroDetailResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HeroDetailResp message, length delimited. Does not implicitly {@link simplegoactor.client.HeroDetailResp.verify|verify} messages.
             * @param message HeroDetailResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHeroDetailResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HeroDetailResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HeroDetailResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HeroDetailResp;

            /**
             * Decodes a HeroDetailResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HeroDetailResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HeroDetailResp;

            /**
             * Verifies a HeroDetailResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HeroDetailResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HeroDetailResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HeroDetailResp;

            /**
             * Creates a plain object from a HeroDetailResp message. Also converts values to other types if specified.
             * @param message HeroDetailResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HeroDetailResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HeroDetailResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HeroDetailResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a HeroAttrPromoteReq. */
        interface IHeroAttrPromoteReq {

            /** HeroAttrPromoteReq itemId */
            itemId?: (number|null);

            /** HeroAttrPromoteReq useMofu */
            useMofu?: (boolean|null);

            /** HeroAttrPromoteReq attrType */
            attrType?: (simplegoactor.client.AttrPromoteType|null);
        }

        /** Represents a HeroAttrPromoteReq. */
        class HeroAttrPromoteReq implements IHeroAttrPromoteReq {

            /**
             * Constructs a new HeroAttrPromoteReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHeroAttrPromoteReq);

            /** HeroAttrPromoteReq itemId. */
            public itemId: number;

            /** HeroAttrPromoteReq useMofu. */
            public useMofu: boolean;

            /** HeroAttrPromoteReq attrType. */
            public attrType: simplegoactor.client.AttrPromoteType;

            /**
             * Creates a new HeroAttrPromoteReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HeroAttrPromoteReq instance
             */
            public static create(properties?: simplegoactor.client.IHeroAttrPromoteReq): simplegoactor.client.HeroAttrPromoteReq;

            /**
             * Encodes the specified HeroAttrPromoteReq message. Does not implicitly {@link simplegoactor.client.HeroAttrPromoteReq.verify|verify} messages.
             * @param message HeroAttrPromoteReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHeroAttrPromoteReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HeroAttrPromoteReq message, length delimited. Does not implicitly {@link simplegoactor.client.HeroAttrPromoteReq.verify|verify} messages.
             * @param message HeroAttrPromoteReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHeroAttrPromoteReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HeroAttrPromoteReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HeroAttrPromoteReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HeroAttrPromoteReq;

            /**
             * Decodes a HeroAttrPromoteReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HeroAttrPromoteReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HeroAttrPromoteReq;

            /**
             * Verifies a HeroAttrPromoteReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HeroAttrPromoteReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HeroAttrPromoteReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HeroAttrPromoteReq;

            /**
             * Creates a plain object from a HeroAttrPromoteReq message. Also converts values to other types if specified.
             * @param message HeroAttrPromoteReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HeroAttrPromoteReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HeroAttrPromoteReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HeroAttrPromoteReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a HeroAttrPromoteResp. */
        interface IHeroAttrPromoteResp {

            /** HeroAttrPromoteResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** HeroAttrPromoteResp promoteSuccess */
            promoteSuccess?: (boolean|null);

            /** HeroAttrPromoteResp spot */
            spot?: (number|null);

            /** HeroAttrPromoteResp attrValue */
            attrValue?: (number|null);

            /** HeroAttrPromoteResp hero */
            hero?: (simplegoactor.client.IHeroInfo|null);
        }

        /** Represents a HeroAttrPromoteResp. */
        class HeroAttrPromoteResp implements IHeroAttrPromoteResp {

            /**
             * Constructs a new HeroAttrPromoteResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHeroAttrPromoteResp);

            /** HeroAttrPromoteResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** HeroAttrPromoteResp promoteSuccess. */
            public promoteSuccess: boolean;

            /** HeroAttrPromoteResp spot. */
            public spot: number;

            /** HeroAttrPromoteResp attrValue. */
            public attrValue: number;

            /** HeroAttrPromoteResp hero. */
            public hero?: (simplegoactor.client.IHeroInfo|null);

            /**
             * Creates a new HeroAttrPromoteResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HeroAttrPromoteResp instance
             */
            public static create(properties?: simplegoactor.client.IHeroAttrPromoteResp): simplegoactor.client.HeroAttrPromoteResp;

            /**
             * Encodes the specified HeroAttrPromoteResp message. Does not implicitly {@link simplegoactor.client.HeroAttrPromoteResp.verify|verify} messages.
             * @param message HeroAttrPromoteResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHeroAttrPromoteResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HeroAttrPromoteResp message, length delimited. Does not implicitly {@link simplegoactor.client.HeroAttrPromoteResp.verify|verify} messages.
             * @param message HeroAttrPromoteResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHeroAttrPromoteResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HeroAttrPromoteResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HeroAttrPromoteResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HeroAttrPromoteResp;

            /**
             * Decodes a HeroAttrPromoteResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HeroAttrPromoteResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HeroAttrPromoteResp;

            /**
             * Verifies a HeroAttrPromoteResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HeroAttrPromoteResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HeroAttrPromoteResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HeroAttrPromoteResp;

            /**
             * Creates a plain object from a HeroAttrPromoteResp message. Also converts values to other types if specified.
             * @param message HeroAttrPromoteResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HeroAttrPromoteResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HeroAttrPromoteResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HeroAttrPromoteResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a ShopBuyReq. */
        interface IShopBuyReq {

            /** ShopBuyReq shopId */
            shopId?: (number|null);

            /** ShopBuyReq itemId */
            itemId?: (number|null);

            /** ShopBuyReq count */
            count?: (number|null);
        }

        /** Represents a ShopBuyReq. */
        class ShopBuyReq implements IShopBuyReq {

            /**
             * Constructs a new ShopBuyReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IShopBuyReq);

            /** ShopBuyReq shopId. */
            public shopId: number;

            /** ShopBuyReq itemId. */
            public itemId: number;

            /** ShopBuyReq count. */
            public count: number;

            /**
             * Creates a new ShopBuyReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns ShopBuyReq instance
             */
            public static create(properties?: simplegoactor.client.IShopBuyReq): simplegoactor.client.ShopBuyReq;

            /**
             * Encodes the specified ShopBuyReq message. Does not implicitly {@link simplegoactor.client.ShopBuyReq.verify|verify} messages.
             * @param message ShopBuyReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IShopBuyReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified ShopBuyReq message, length delimited. Does not implicitly {@link simplegoactor.client.ShopBuyReq.verify|verify} messages.
             * @param message ShopBuyReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IShopBuyReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a ShopBuyReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns ShopBuyReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.ShopBuyReq;

            /**
             * Decodes a ShopBuyReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns ShopBuyReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.ShopBuyReq;

            /**
             * Verifies a ShopBuyReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a ShopBuyReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns ShopBuyReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.ShopBuyReq;

            /**
             * Creates a plain object from a ShopBuyReq message. Also converts values to other types if specified.
             * @param message ShopBuyReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.ShopBuyReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this ShopBuyReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for ShopBuyReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a ShopBuyResp. */
        interface IShopBuyResp {

            /** ShopBuyResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** ShopBuyResp itemId */
            itemId?: (number|null);

            /** ShopBuyResp count */
            count?: (number|null);

            /** ShopBuyResp newCoin */
            newCoin?: (number|Long|null);
        }

        /** Represents a ShopBuyResp. */
        class ShopBuyResp implements IShopBuyResp {

            /**
             * Constructs a new ShopBuyResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IShopBuyResp);

            /** ShopBuyResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** ShopBuyResp itemId. */
            public itemId: number;

            /** ShopBuyResp count. */
            public count: number;

            /** ShopBuyResp newCoin. */
            public newCoin: (number|Long);

            /**
             * Creates a new ShopBuyResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns ShopBuyResp instance
             */
            public static create(properties?: simplegoactor.client.IShopBuyResp): simplegoactor.client.ShopBuyResp;

            /**
             * Encodes the specified ShopBuyResp message. Does not implicitly {@link simplegoactor.client.ShopBuyResp.verify|verify} messages.
             * @param message ShopBuyResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IShopBuyResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified ShopBuyResp message, length delimited. Does not implicitly {@link simplegoactor.client.ShopBuyResp.verify|verify} messages.
             * @param message ShopBuyResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IShopBuyResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a ShopBuyResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns ShopBuyResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.ShopBuyResp;

            /**
             * Decodes a ShopBuyResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns ShopBuyResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.ShopBuyResp;

            /**
             * Verifies a ShopBuyResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a ShopBuyResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns ShopBuyResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.ShopBuyResp;

            /**
             * Creates a plain object from a ShopBuyResp message. Also converts values to other types if specified.
             * @param message ShopBuyResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.ShopBuyResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this ShopBuyResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for ShopBuyResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BagHandleReq. */
        interface IBagHandleReq {

            /** BagHandleReq itemId */
            itemId?: (number|null);

            /** BagHandleReq count */
            count?: (number|null);

            /** BagHandleReq handleType */
            handleType?: (simplegoactor.client.BagHandleType|null);
        }

        /** Represents a BagHandleReq. */
        class BagHandleReq implements IBagHandleReq {

            /**
             * Constructs a new BagHandleReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBagHandleReq);

            /** BagHandleReq itemId. */
            public itemId: number;

            /** BagHandleReq count. */
            public count: number;

            /** BagHandleReq handleType. */
            public handleType: simplegoactor.client.BagHandleType;

            /**
             * Creates a new BagHandleReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BagHandleReq instance
             */
            public static create(properties?: simplegoactor.client.IBagHandleReq): simplegoactor.client.BagHandleReq;

            /**
             * Encodes the specified BagHandleReq message. Does not implicitly {@link simplegoactor.client.BagHandleReq.verify|verify} messages.
             * @param message BagHandleReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBagHandleReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BagHandleReq message, length delimited. Does not implicitly {@link simplegoactor.client.BagHandleReq.verify|verify} messages.
             * @param message BagHandleReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBagHandleReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BagHandleReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BagHandleReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BagHandleReq;

            /**
             * Decodes a BagHandleReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BagHandleReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BagHandleReq;

            /**
             * Verifies a BagHandleReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BagHandleReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BagHandleReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BagHandleReq;

            /**
             * Creates a plain object from a BagHandleReq message. Also converts values to other types if specified.
             * @param message BagHandleReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BagHandleReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BagHandleReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BagHandleReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BagHandleResp. */
        interface IBagHandleResp {

            /** BagHandleResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** BagHandleResp itemId */
            itemId?: (number|null);

            /** BagHandleResp remainCount */
            remainCount?: (number|null);

            /** BagHandleResp newCoin */
            newCoin?: (number|Long|null);
        }

        /** Represents a BagHandleResp. */
        class BagHandleResp implements IBagHandleResp {

            /**
             * Constructs a new BagHandleResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBagHandleResp);

            /** BagHandleResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** BagHandleResp itemId. */
            public itemId: number;

            /** BagHandleResp remainCount. */
            public remainCount: number;

            /** BagHandleResp newCoin. */
            public newCoin: (number|Long);

            /**
             * Creates a new BagHandleResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BagHandleResp instance
             */
            public static create(properties?: simplegoactor.client.IBagHandleResp): simplegoactor.client.BagHandleResp;

            /**
             * Encodes the specified BagHandleResp message. Does not implicitly {@link simplegoactor.client.BagHandleResp.verify|verify} messages.
             * @param message BagHandleResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBagHandleResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BagHandleResp message, length delimited. Does not implicitly {@link simplegoactor.client.BagHandleResp.verify|verify} messages.
             * @param message BagHandleResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBagHandleResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BagHandleResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BagHandleResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BagHandleResp;

            /**
             * Decodes a BagHandleResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BagHandleResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BagHandleResp;

            /**
             * Verifies a BagHandleResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BagHandleResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BagHandleResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BagHandleResp;

            /**
             * Creates a plain object from a BagHandleResp message. Also converts values to other types if specified.
             * @param message BagHandleResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BagHandleResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BagHandleResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BagHandleResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of an AuctionListItemReq. */
        interface IAuctionListItemReq {

            /** AuctionListItemReq itemId */
            itemId?: (number|null);

            /** AuctionListItemReq price */
            price?: (number|null);

            /** AuctionListItemReq count */
            count?: (number|null);
        }

        /** Represents an AuctionListItemReq. */
        class AuctionListItemReq implements IAuctionListItemReq {

            /**
             * Constructs a new AuctionListItemReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IAuctionListItemReq);

            /** AuctionListItemReq itemId. */
            public itemId: number;

            /** AuctionListItemReq price. */
            public price: number;

            /** AuctionListItemReq count. */
            public count: number;

            /**
             * Creates a new AuctionListItemReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns AuctionListItemReq instance
             */
            public static create(properties?: simplegoactor.client.IAuctionListItemReq): simplegoactor.client.AuctionListItemReq;

            /**
             * Encodes the specified AuctionListItemReq message. Does not implicitly {@link simplegoactor.client.AuctionListItemReq.verify|verify} messages.
             * @param message AuctionListItemReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IAuctionListItemReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified AuctionListItemReq message, length delimited. Does not implicitly {@link simplegoactor.client.AuctionListItemReq.verify|verify} messages.
             * @param message AuctionListItemReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IAuctionListItemReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes an AuctionListItemReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns AuctionListItemReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.AuctionListItemReq;

            /**
             * Decodes an AuctionListItemReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns AuctionListItemReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.AuctionListItemReq;

            /**
             * Verifies an AuctionListItemReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates an AuctionListItemReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns AuctionListItemReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.AuctionListItemReq;

            /**
             * Creates a plain object from an AuctionListItemReq message. Also converts values to other types if specified.
             * @param message AuctionListItemReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.AuctionListItemReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this AuctionListItemReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for AuctionListItemReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of an AuctionListItemResp. */
        interface IAuctionListItemResp {

            /** AuctionListItemResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** AuctionListItemResp item */
            item?: (simplegoactor.client.IAuctionItemInfo|null);
        }

        /** Represents an AuctionListItemResp. */
        class AuctionListItemResp implements IAuctionListItemResp {

            /**
             * Constructs a new AuctionListItemResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IAuctionListItemResp);

            /** AuctionListItemResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** AuctionListItemResp item. */
            public item?: (simplegoactor.client.IAuctionItemInfo|null);

            /**
             * Creates a new AuctionListItemResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns AuctionListItemResp instance
             */
            public static create(properties?: simplegoactor.client.IAuctionListItemResp): simplegoactor.client.AuctionListItemResp;

            /**
             * Encodes the specified AuctionListItemResp message. Does not implicitly {@link simplegoactor.client.AuctionListItemResp.verify|verify} messages.
             * @param message AuctionListItemResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IAuctionListItemResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified AuctionListItemResp message, length delimited. Does not implicitly {@link simplegoactor.client.AuctionListItemResp.verify|verify} messages.
             * @param message AuctionListItemResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IAuctionListItemResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes an AuctionListItemResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns AuctionListItemResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.AuctionListItemResp;

            /**
             * Decodes an AuctionListItemResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns AuctionListItemResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.AuctionListItemResp;

            /**
             * Verifies an AuctionListItemResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates an AuctionListItemResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns AuctionListItemResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.AuctionListItemResp;

            /**
             * Creates a plain object from an AuctionListItemResp message. Also converts values to other types if specified.
             * @param message AuctionListItemResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.AuctionListItemResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this AuctionListItemResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for AuctionListItemResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of an AuctionBidReq. */
        interface IAuctionBidReq {

            /** AuctionBidReq auctionId */
            auctionId?: (number|Long|null);

            /** AuctionBidReq price */
            price?: (number|null);
        }

        /** Represents an AuctionBidReq. */
        class AuctionBidReq implements IAuctionBidReq {

            /**
             * Constructs a new AuctionBidReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IAuctionBidReq);

            /** AuctionBidReq auctionId. */
            public auctionId: (number|Long);

            /** AuctionBidReq price. */
            public price: number;

            /**
             * Creates a new AuctionBidReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns AuctionBidReq instance
             */
            public static create(properties?: simplegoactor.client.IAuctionBidReq): simplegoactor.client.AuctionBidReq;

            /**
             * Encodes the specified AuctionBidReq message. Does not implicitly {@link simplegoactor.client.AuctionBidReq.verify|verify} messages.
             * @param message AuctionBidReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IAuctionBidReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified AuctionBidReq message, length delimited. Does not implicitly {@link simplegoactor.client.AuctionBidReq.verify|verify} messages.
             * @param message AuctionBidReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IAuctionBidReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes an AuctionBidReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns AuctionBidReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.AuctionBidReq;

            /**
             * Decodes an AuctionBidReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns AuctionBidReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.AuctionBidReq;

            /**
             * Verifies an AuctionBidReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates an AuctionBidReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns AuctionBidReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.AuctionBidReq;

            /**
             * Creates a plain object from an AuctionBidReq message. Also converts values to other types if specified.
             * @param message AuctionBidReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.AuctionBidReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this AuctionBidReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for AuctionBidReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of an AuctionBidResp. */
        interface IAuctionBidResp {

            /** AuctionBidResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** AuctionBidResp item */
            item?: (simplegoactor.client.IAuctionItemInfo|null);

            /** AuctionBidResp newCoin */
            newCoin?: (number|Long|null);
        }

        /** Represents an AuctionBidResp. */
        class AuctionBidResp implements IAuctionBidResp {

            /**
             * Constructs a new AuctionBidResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IAuctionBidResp);

            /** AuctionBidResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** AuctionBidResp item. */
            public item?: (simplegoactor.client.IAuctionItemInfo|null);

            /** AuctionBidResp newCoin. */
            public newCoin: (number|Long);

            /**
             * Creates a new AuctionBidResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns AuctionBidResp instance
             */
            public static create(properties?: simplegoactor.client.IAuctionBidResp): simplegoactor.client.AuctionBidResp;

            /**
             * Encodes the specified AuctionBidResp message. Does not implicitly {@link simplegoactor.client.AuctionBidResp.verify|verify} messages.
             * @param message AuctionBidResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IAuctionBidResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified AuctionBidResp message, length delimited. Does not implicitly {@link simplegoactor.client.AuctionBidResp.verify|verify} messages.
             * @param message AuctionBidResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IAuctionBidResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes an AuctionBidResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns AuctionBidResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.AuctionBidResp;

            /**
             * Decodes an AuctionBidResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns AuctionBidResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.AuctionBidResp;

            /**
             * Verifies an AuctionBidResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates an AuctionBidResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns AuctionBidResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.AuctionBidResp;

            /**
             * Creates a plain object from an AuctionBidResp message. Also converts values to other types if specified.
             * @param message AuctionBidResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.AuctionBidResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this AuctionBidResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for AuctionBidResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of an AuctionQueryListReq. */
        interface IAuctionQueryListReq {
        }

        /** Represents an AuctionQueryListReq. */
        class AuctionQueryListReq implements IAuctionQueryListReq {

            /**
             * Constructs a new AuctionQueryListReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IAuctionQueryListReq);

            /**
             * Creates a new AuctionQueryListReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns AuctionQueryListReq instance
             */
            public static create(properties?: simplegoactor.client.IAuctionQueryListReq): simplegoactor.client.AuctionQueryListReq;

            /**
             * Encodes the specified AuctionQueryListReq message. Does not implicitly {@link simplegoactor.client.AuctionQueryListReq.verify|verify} messages.
             * @param message AuctionQueryListReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IAuctionQueryListReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified AuctionQueryListReq message, length delimited. Does not implicitly {@link simplegoactor.client.AuctionQueryListReq.verify|verify} messages.
             * @param message AuctionQueryListReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IAuctionQueryListReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes an AuctionQueryListReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns AuctionQueryListReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.AuctionQueryListReq;

            /**
             * Decodes an AuctionQueryListReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns AuctionQueryListReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.AuctionQueryListReq;

            /**
             * Verifies an AuctionQueryListReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates an AuctionQueryListReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns AuctionQueryListReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.AuctionQueryListReq;

            /**
             * Creates a plain object from an AuctionQueryListReq message. Also converts values to other types if specified.
             * @param message AuctionQueryListReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.AuctionQueryListReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this AuctionQueryListReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for AuctionQueryListReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of an AuctionQueryListResp. */
        interface IAuctionQueryListResp {

            /** AuctionQueryListResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** AuctionQueryListResp items */
            items?: (simplegoactor.client.IAuctionItemInfo[]|null);
        }

        /** Represents an AuctionQueryListResp. */
        class AuctionQueryListResp implements IAuctionQueryListResp {

            /**
             * Constructs a new AuctionQueryListResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IAuctionQueryListResp);

            /** AuctionQueryListResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** AuctionQueryListResp items. */
            public items: simplegoactor.client.IAuctionItemInfo[];

            /**
             * Creates a new AuctionQueryListResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns AuctionQueryListResp instance
             */
            public static create(properties?: simplegoactor.client.IAuctionQueryListResp): simplegoactor.client.AuctionQueryListResp;

            /**
             * Encodes the specified AuctionQueryListResp message. Does not implicitly {@link simplegoactor.client.AuctionQueryListResp.verify|verify} messages.
             * @param message AuctionQueryListResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IAuctionQueryListResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified AuctionQueryListResp message, length delimited. Does not implicitly {@link simplegoactor.client.AuctionQueryListResp.verify|verify} messages.
             * @param message AuctionQueryListResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IAuctionQueryListResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes an AuctionQueryListResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns AuctionQueryListResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.AuctionQueryListResp;

            /**
             * Decodes an AuctionQueryListResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns AuctionQueryListResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.AuctionQueryListResp;

            /**
             * Verifies an AuctionQueryListResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates an AuctionQueryListResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns AuctionQueryListResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.AuctionQueryListResp;

            /**
             * Creates a plain object from an AuctionQueryListResp message. Also converts values to other types if specified.
             * @param message AuctionQueryListResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.AuctionQueryListResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this AuctionQueryListResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for AuctionQueryListResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a FollowOpReq. */
        interface IFollowOpReq {

            /** FollowOpReq targetPlayerId */
            targetPlayerId?: (number|Long|null);

            /** FollowOpReq isFollow */
            isFollow?: (boolean|null);
        }

        /** Represents a FollowOpReq. */
        class FollowOpReq implements IFollowOpReq {

            /**
             * Constructs a new FollowOpReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IFollowOpReq);

            /** FollowOpReq targetPlayerId. */
            public targetPlayerId: (number|Long);

            /** FollowOpReq isFollow. */
            public isFollow: boolean;

            /**
             * Creates a new FollowOpReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns FollowOpReq instance
             */
            public static create(properties?: simplegoactor.client.IFollowOpReq): simplegoactor.client.FollowOpReq;

            /**
             * Encodes the specified FollowOpReq message. Does not implicitly {@link simplegoactor.client.FollowOpReq.verify|verify} messages.
             * @param message FollowOpReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IFollowOpReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified FollowOpReq message, length delimited. Does not implicitly {@link simplegoactor.client.FollowOpReq.verify|verify} messages.
             * @param message FollowOpReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IFollowOpReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a FollowOpReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns FollowOpReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.FollowOpReq;

            /**
             * Decodes a FollowOpReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns FollowOpReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.FollowOpReq;

            /**
             * Verifies a FollowOpReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a FollowOpReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns FollowOpReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.FollowOpReq;

            /**
             * Creates a plain object from a FollowOpReq message. Also converts values to other types if specified.
             * @param message FollowOpReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.FollowOpReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this FollowOpReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for FollowOpReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a FollowOpResp. */
        interface IFollowOpResp {

            /** FollowOpResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** FollowOpResp targetPlayerId */
            targetPlayerId?: (number|Long|null);

            /** FollowOpResp isFollow */
            isFollow?: (boolean|null);
        }

        /** Represents a FollowOpResp. */
        class FollowOpResp implements IFollowOpResp {

            /**
             * Constructs a new FollowOpResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IFollowOpResp);

            /** FollowOpResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** FollowOpResp targetPlayerId. */
            public targetPlayerId: (number|Long);

            /** FollowOpResp isFollow. */
            public isFollow: boolean;

            /**
             * Creates a new FollowOpResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns FollowOpResp instance
             */
            public static create(properties?: simplegoactor.client.IFollowOpResp): simplegoactor.client.FollowOpResp;

            /**
             * Encodes the specified FollowOpResp message. Does not implicitly {@link simplegoactor.client.FollowOpResp.verify|verify} messages.
             * @param message FollowOpResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IFollowOpResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified FollowOpResp message, length delimited. Does not implicitly {@link simplegoactor.client.FollowOpResp.verify|verify} messages.
             * @param message FollowOpResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IFollowOpResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a FollowOpResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns FollowOpResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.FollowOpResp;

            /**
             * Decodes a FollowOpResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns FollowOpResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.FollowOpResp;

            /**
             * Verifies a FollowOpResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a FollowOpResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns FollowOpResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.FollowOpResp;

            /**
             * Creates a plain object from a FollowOpResp message. Also converts values to other types if specified.
             * @param message FollowOpResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.FollowOpResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this FollowOpResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for FollowOpResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a FollowListReq. */
        interface IFollowListReq {

            /** FollowListReq queryState */
            queryState?: (simplegoactor.client.QueryUserState|null);
        }

        /** Represents a FollowListReq. */
        class FollowListReq implements IFollowListReq {

            /**
             * Constructs a new FollowListReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IFollowListReq);

            /** FollowListReq queryState. */
            public queryState: simplegoactor.client.QueryUserState;

            /**
             * Creates a new FollowListReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns FollowListReq instance
             */
            public static create(properties?: simplegoactor.client.IFollowListReq): simplegoactor.client.FollowListReq;

            /**
             * Encodes the specified FollowListReq message. Does not implicitly {@link simplegoactor.client.FollowListReq.verify|verify} messages.
             * @param message FollowListReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IFollowListReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified FollowListReq message, length delimited. Does not implicitly {@link simplegoactor.client.FollowListReq.verify|verify} messages.
             * @param message FollowListReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IFollowListReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a FollowListReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns FollowListReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.FollowListReq;

            /**
             * Decodes a FollowListReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns FollowListReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.FollowListReq;

            /**
             * Verifies a FollowListReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a FollowListReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns FollowListReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.FollowListReq;

            /**
             * Creates a plain object from a FollowListReq message. Also converts values to other types if specified.
             * @param message FollowListReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.FollowListReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this FollowListReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for FollowListReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a FollowListResp. */
        interface IFollowListResp {

            /** FollowListResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** FollowListResp follows */
            follows?: (simplegoactor.client.IPlayerProfile[]|null);
        }

        /** Represents a FollowListResp. */
        class FollowListResp implements IFollowListResp {

            /**
             * Constructs a new FollowListResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IFollowListResp);

            /** FollowListResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** FollowListResp follows. */
            public follows: simplegoactor.client.IPlayerProfile[];

            /**
             * Creates a new FollowListResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns FollowListResp instance
             */
            public static create(properties?: simplegoactor.client.IFollowListResp): simplegoactor.client.FollowListResp;

            /**
             * Encodes the specified FollowListResp message. Does not implicitly {@link simplegoactor.client.FollowListResp.verify|verify} messages.
             * @param message FollowListResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IFollowListResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified FollowListResp message, length delimited. Does not implicitly {@link simplegoactor.client.FollowListResp.verify|verify} messages.
             * @param message FollowListResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IFollowListResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a FollowListResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns FollowListResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.FollowListResp;

            /**
             * Decodes a FollowListResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns FollowListResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.FollowListResp;

            /**
             * Verifies a FollowListResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a FollowListResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns FollowListResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.FollowListResp;

            /**
             * Creates a plain object from a FollowListResp message. Also converts values to other types if specified.
             * @param message FollowListResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.FollowListResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this FollowListResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for FollowListResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a PlayerSearchReq. */
        interface IPlayerSearchReq {

            /** PlayerSearchReq nickname */
            nickname?: (string|null);
        }

        /** Represents a PlayerSearchReq. */
        class PlayerSearchReq implements IPlayerSearchReq {

            /**
             * Constructs a new PlayerSearchReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IPlayerSearchReq);

            /** PlayerSearchReq nickname. */
            public nickname: string;

            /**
             * Creates a new PlayerSearchReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns PlayerSearchReq instance
             */
            public static create(properties?: simplegoactor.client.IPlayerSearchReq): simplegoactor.client.PlayerSearchReq;

            /**
             * Encodes the specified PlayerSearchReq message. Does not implicitly {@link simplegoactor.client.PlayerSearchReq.verify|verify} messages.
             * @param message PlayerSearchReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IPlayerSearchReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified PlayerSearchReq message, length delimited. Does not implicitly {@link simplegoactor.client.PlayerSearchReq.verify|verify} messages.
             * @param message PlayerSearchReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IPlayerSearchReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a PlayerSearchReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns PlayerSearchReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.PlayerSearchReq;

            /**
             * Decodes a PlayerSearchReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns PlayerSearchReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.PlayerSearchReq;

            /**
             * Verifies a PlayerSearchReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a PlayerSearchReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns PlayerSearchReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.PlayerSearchReq;

            /**
             * Creates a plain object from a PlayerSearchReq message. Also converts values to other types if specified.
             * @param message PlayerSearchReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.PlayerSearchReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this PlayerSearchReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for PlayerSearchReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a PlayerSearchResp. */
        interface IPlayerSearchResp {

            /** PlayerSearchResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** PlayerSearchResp members */
            members?: (simplegoactor.client.IRoomMember[]|null);
        }

        /** Represents a PlayerSearchResp. */
        class PlayerSearchResp implements IPlayerSearchResp {

            /**
             * Constructs a new PlayerSearchResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IPlayerSearchResp);

            /** PlayerSearchResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** PlayerSearchResp members. */
            public members: simplegoactor.client.IRoomMember[];

            /**
             * Creates a new PlayerSearchResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns PlayerSearchResp instance
             */
            public static create(properties?: simplegoactor.client.IPlayerSearchResp): simplegoactor.client.PlayerSearchResp;

            /**
             * Encodes the specified PlayerSearchResp message. Does not implicitly {@link simplegoactor.client.PlayerSearchResp.verify|verify} messages.
             * @param message PlayerSearchResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IPlayerSearchResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified PlayerSearchResp message, length delimited. Does not implicitly {@link simplegoactor.client.PlayerSearchResp.verify|verify} messages.
             * @param message PlayerSearchResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IPlayerSearchResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a PlayerSearchResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns PlayerSearchResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.PlayerSearchResp;

            /**
             * Decodes a PlayerSearchResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns PlayerSearchResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.PlayerSearchResp;

            /**
             * Verifies a PlayerSearchResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a PlayerSearchResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns PlayerSearchResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.PlayerSearchResp;

            /**
             * Creates a plain object from a PlayerSearchResp message. Also converts values to other types if specified.
             * @param message PlayerSearchResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.PlayerSearchResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this PlayerSearchResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for PlayerSearchResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a UserStatusQueryReq. */
        interface IUserStatusQueryReq {

            /** UserStatusQueryReq playerIds */
            playerIds?: ((number|Long)[]|null);
        }

        /** Represents a UserStatusQueryReq. */
        class UserStatusQueryReq implements IUserStatusQueryReq {

            /**
             * Constructs a new UserStatusQueryReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IUserStatusQueryReq);

            /** UserStatusQueryReq playerIds. */
            public playerIds: (number|Long)[];

            /**
             * Creates a new UserStatusQueryReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns UserStatusQueryReq instance
             */
            public static create(properties?: simplegoactor.client.IUserStatusQueryReq): simplegoactor.client.UserStatusQueryReq;

            /**
             * Encodes the specified UserStatusQueryReq message. Does not implicitly {@link simplegoactor.client.UserStatusQueryReq.verify|verify} messages.
             * @param message UserStatusQueryReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IUserStatusQueryReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified UserStatusQueryReq message, length delimited. Does not implicitly {@link simplegoactor.client.UserStatusQueryReq.verify|verify} messages.
             * @param message UserStatusQueryReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IUserStatusQueryReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a UserStatusQueryReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns UserStatusQueryReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.UserStatusQueryReq;

            /**
             * Decodes a UserStatusQueryReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns UserStatusQueryReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.UserStatusQueryReq;

            /**
             * Verifies a UserStatusQueryReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a UserStatusQueryReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns UserStatusQueryReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.UserStatusQueryReq;

            /**
             * Creates a plain object from a UserStatusQueryReq message. Also converts values to other types if specified.
             * @param message UserStatusQueryReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.UserStatusQueryReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this UserStatusQueryReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for UserStatusQueryReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a UserStatusQueryResp. */
        interface IUserStatusQueryResp {

            /** UserStatusQueryResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** UserStatusQueryResp onlineFlags */
            onlineFlags?: (boolean[]|null);
        }

        /** Represents a UserStatusQueryResp. */
        class UserStatusQueryResp implements IUserStatusQueryResp {

            /**
             * Constructs a new UserStatusQueryResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IUserStatusQueryResp);

            /** UserStatusQueryResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** UserStatusQueryResp onlineFlags. */
            public onlineFlags: boolean[];

            /**
             * Creates a new UserStatusQueryResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns UserStatusQueryResp instance
             */
            public static create(properties?: simplegoactor.client.IUserStatusQueryResp): simplegoactor.client.UserStatusQueryResp;

            /**
             * Encodes the specified UserStatusQueryResp message. Does not implicitly {@link simplegoactor.client.UserStatusQueryResp.verify|verify} messages.
             * @param message UserStatusQueryResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IUserStatusQueryResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified UserStatusQueryResp message, length delimited. Does not implicitly {@link simplegoactor.client.UserStatusQueryResp.verify|verify} messages.
             * @param message UserStatusQueryResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IUserStatusQueryResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a UserStatusQueryResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns UserStatusQueryResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.UserStatusQueryResp;

            /**
             * Decodes a UserStatusQueryResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns UserStatusQueryResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.UserStatusQueryResp;

            /**
             * Verifies a UserStatusQueryResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a UserStatusQueryResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns UserStatusQueryResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.UserStatusQueryResp;

            /**
             * Creates a plain object from a UserStatusQueryResp message. Also converts values to other types if specified.
             * @param message UserStatusQueryResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.UserStatusQueryResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this UserStatusQueryResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for UserStatusQueryResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a ChatSendReq. */
        interface IChatSendReq {

            /** ChatSendReq chatMessage */
            chatMessage?: (simplegoactor.client.IChatMessage|null);
        }

        /** Represents a ChatSendReq. */
        class ChatSendReq implements IChatSendReq {

            /**
             * Constructs a new ChatSendReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IChatSendReq);

            /** ChatSendReq chatMessage. */
            public chatMessage?: (simplegoactor.client.IChatMessage|null);

            /**
             * Creates a new ChatSendReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns ChatSendReq instance
             */
            public static create(properties?: simplegoactor.client.IChatSendReq): simplegoactor.client.ChatSendReq;

            /**
             * Encodes the specified ChatSendReq message. Does not implicitly {@link simplegoactor.client.ChatSendReq.verify|verify} messages.
             * @param message ChatSendReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IChatSendReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified ChatSendReq message, length delimited. Does not implicitly {@link simplegoactor.client.ChatSendReq.verify|verify} messages.
             * @param message ChatSendReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IChatSendReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a ChatSendReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns ChatSendReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.ChatSendReq;

            /**
             * Decodes a ChatSendReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns ChatSendReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.ChatSendReq;

            /**
             * Verifies a ChatSendReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a ChatSendReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns ChatSendReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.ChatSendReq;

            /**
             * Creates a plain object from a ChatSendReq message. Also converts values to other types if specified.
             * @param message ChatSendReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.ChatSendReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this ChatSendReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for ChatSendReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a ChatSendResp. */
        interface IChatSendResp {

            /** ChatSendResp code */
            code?: (simplegoactor.client.ErrorCode|null);
        }

        /** Represents a ChatSendResp. */
        class ChatSendResp implements IChatSendResp {

            /**
             * Constructs a new ChatSendResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IChatSendResp);

            /** ChatSendResp code. */
            public code: simplegoactor.client.ErrorCode;

            /**
             * Creates a new ChatSendResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns ChatSendResp instance
             */
            public static create(properties?: simplegoactor.client.IChatSendResp): simplegoactor.client.ChatSendResp;

            /**
             * Encodes the specified ChatSendResp message. Does not implicitly {@link simplegoactor.client.ChatSendResp.verify|verify} messages.
             * @param message ChatSendResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IChatSendResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified ChatSendResp message, length delimited. Does not implicitly {@link simplegoactor.client.ChatSendResp.verify|verify} messages.
             * @param message ChatSendResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IChatSendResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a ChatSendResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns ChatSendResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.ChatSendResp;

            /**
             * Decodes a ChatSendResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns ChatSendResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.ChatSendResp;

            /**
             * Verifies a ChatSendResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a ChatSendResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns ChatSendResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.ChatSendResp;

            /**
             * Creates a plain object from a ChatSendResp message. Also converts values to other types if specified.
             * @param message ChatSendResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.ChatSendResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this ChatSendResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for ChatSendResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a UserStatusChangePush. */
        interface IUserStatusChangePush {

            /** UserStatusChangePush changes */
            changes?: (simplegoactor.client.IUserStatusChangeItem[]|null);
        }

        /** Represents a UserStatusChangePush. */
        class UserStatusChangePush implements IUserStatusChangePush {

            /**
             * Constructs a new UserStatusChangePush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IUserStatusChangePush);

            /** UserStatusChangePush changes. */
            public changes: simplegoactor.client.IUserStatusChangeItem[];

            /**
             * Creates a new UserStatusChangePush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns UserStatusChangePush instance
             */
            public static create(properties?: simplegoactor.client.IUserStatusChangePush): simplegoactor.client.UserStatusChangePush;

            /**
             * Encodes the specified UserStatusChangePush message. Does not implicitly {@link simplegoactor.client.UserStatusChangePush.verify|verify} messages.
             * @param message UserStatusChangePush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IUserStatusChangePush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified UserStatusChangePush message, length delimited. Does not implicitly {@link simplegoactor.client.UserStatusChangePush.verify|verify} messages.
             * @param message UserStatusChangePush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IUserStatusChangePush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a UserStatusChangePush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns UserStatusChangePush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.UserStatusChangePush;

            /**
             * Decodes a UserStatusChangePush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns UserStatusChangePush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.UserStatusChangePush;

            /**
             * Verifies a UserStatusChangePush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a UserStatusChangePush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns UserStatusChangePush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.UserStatusChangePush;

            /**
             * Creates a plain object from a UserStatusChangePush message. Also converts values to other types if specified.
             * @param message UserStatusChangePush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.UserStatusChangePush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this UserStatusChangePush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for UserStatusChangePush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a ChatMsgPush. */
        interface IChatMsgPush {

            /** ChatMsgPush compMessages */
            compMessages?: (simplegoactor.client.IChatMessage[]|null);

            /** ChatMsgPush privateMessages */
            privateMessages?: (simplegoactor.client.IChatMessage[]|null);

            /** ChatMsgPush roomMessages */
            roomMessages?: (simplegoactor.client.IChatMessage[]|null);
        }

        /** Represents a ChatMsgPush. */
        class ChatMsgPush implements IChatMsgPush {

            /**
             * Constructs a new ChatMsgPush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IChatMsgPush);

            /** ChatMsgPush compMessages. */
            public compMessages: simplegoactor.client.IChatMessage[];

            /** ChatMsgPush privateMessages. */
            public privateMessages: simplegoactor.client.IChatMessage[];

            /** ChatMsgPush roomMessages. */
            public roomMessages: simplegoactor.client.IChatMessage[];

            /**
             * Creates a new ChatMsgPush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns ChatMsgPush instance
             */
            public static create(properties?: simplegoactor.client.IChatMsgPush): simplegoactor.client.ChatMsgPush;

            /**
             * Encodes the specified ChatMsgPush message. Does not implicitly {@link simplegoactor.client.ChatMsgPush.verify|verify} messages.
             * @param message ChatMsgPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IChatMsgPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified ChatMsgPush message, length delimited. Does not implicitly {@link simplegoactor.client.ChatMsgPush.verify|verify} messages.
             * @param message ChatMsgPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IChatMsgPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a ChatMsgPush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns ChatMsgPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.ChatMsgPush;

            /**
             * Decodes a ChatMsgPush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns ChatMsgPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.ChatMsgPush;

            /**
             * Verifies a ChatMsgPush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a ChatMsgPush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns ChatMsgPush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.ChatMsgPush;

            /**
             * Creates a plain object from a ChatMsgPush message. Also converts values to other types if specified.
             * @param message ChatMsgPush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.ChatMsgPush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this ChatMsgPush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for ChatMsgPush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a UserStatusChangeItem. */
        interface IUserStatusChangeItem {

            /** UserStatusChangeItem playerId */
            playerId?: (number|Long|null);

            /** UserStatusChangeItem online */
            online?: (boolean|null);

            /** UserStatusChangeItem userStatus */
            userStatus?: (simplegoactor.client.UserStatus|null);
        }

        /** Represents a UserStatusChangeItem. */
        class UserStatusChangeItem implements IUserStatusChangeItem {

            /**
             * Constructs a new UserStatusChangeItem.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IUserStatusChangeItem);

            /** UserStatusChangeItem playerId. */
            public playerId: (number|Long);

            /** UserStatusChangeItem online. */
            public online: boolean;

            /** UserStatusChangeItem userStatus. */
            public userStatus: simplegoactor.client.UserStatus;

            /**
             * Creates a new UserStatusChangeItem instance using the specified properties.
             * @param [properties] Properties to set
             * @returns UserStatusChangeItem instance
             */
            public static create(properties?: simplegoactor.client.IUserStatusChangeItem): simplegoactor.client.UserStatusChangeItem;

            /**
             * Encodes the specified UserStatusChangeItem message. Does not implicitly {@link simplegoactor.client.UserStatusChangeItem.verify|verify} messages.
             * @param message UserStatusChangeItem message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IUserStatusChangeItem, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified UserStatusChangeItem message, length delimited. Does not implicitly {@link simplegoactor.client.UserStatusChangeItem.verify|verify} messages.
             * @param message UserStatusChangeItem message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IUserStatusChangeItem, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a UserStatusChangeItem message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns UserStatusChangeItem
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.UserStatusChangeItem;

            /**
             * Decodes a UserStatusChangeItem message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns UserStatusChangeItem
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.UserStatusChangeItem;

            /**
             * Verifies a UserStatusChangeItem message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a UserStatusChangeItem message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns UserStatusChangeItem
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.UserStatusChangeItem;

            /**
             * Creates a plain object from a UserStatusChangeItem message. Also converts values to other types if specified.
             * @param message UserStatusChangeItem
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.UserStatusChangeItem, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this UserStatusChangeItem to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for UserStatusChangeItem
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomValidateOpenReq. */
        interface IRoomValidateOpenReq {
        }

        /** Represents a RoomValidateOpenReq. */
        class RoomValidateOpenReq implements IRoomValidateOpenReq {

            /**
             * Constructs a new RoomValidateOpenReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomValidateOpenReq);

            /**
             * Creates a new RoomValidateOpenReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomValidateOpenReq instance
             */
            public static create(properties?: simplegoactor.client.IRoomValidateOpenReq): simplegoactor.client.RoomValidateOpenReq;

            /**
             * Encodes the specified RoomValidateOpenReq message. Does not implicitly {@link simplegoactor.client.RoomValidateOpenReq.verify|verify} messages.
             * @param message RoomValidateOpenReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomValidateOpenReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomValidateOpenReq message, length delimited. Does not implicitly {@link simplegoactor.client.RoomValidateOpenReq.verify|verify} messages.
             * @param message RoomValidateOpenReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomValidateOpenReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomValidateOpenReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomValidateOpenReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomValidateOpenReq;

            /**
             * Decodes a RoomValidateOpenReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomValidateOpenReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomValidateOpenReq;

            /**
             * Verifies a RoomValidateOpenReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomValidateOpenReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomValidateOpenReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomValidateOpenReq;

            /**
             * Creates a plain object from a RoomValidateOpenReq message. Also converts values to other types if specified.
             * @param message RoomValidateOpenReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomValidateOpenReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomValidateOpenReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomValidateOpenReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomValidateOpenResp. */
        interface IRoomValidateOpenResp {

            /** RoomValidateOpenResp code */
            code?: (simplegoactor.client.ErrorCode|null);
        }

        /** Represents a RoomValidateOpenResp. */
        class RoomValidateOpenResp implements IRoomValidateOpenResp {

            /**
             * Constructs a new RoomValidateOpenResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomValidateOpenResp);

            /** RoomValidateOpenResp code. */
            public code: simplegoactor.client.ErrorCode;

            /**
             * Creates a new RoomValidateOpenResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomValidateOpenResp instance
             */
            public static create(properties?: simplegoactor.client.IRoomValidateOpenResp): simplegoactor.client.RoomValidateOpenResp;

            /**
             * Encodes the specified RoomValidateOpenResp message. Does not implicitly {@link simplegoactor.client.RoomValidateOpenResp.verify|verify} messages.
             * @param message RoomValidateOpenResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomValidateOpenResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomValidateOpenResp message, length delimited. Does not implicitly {@link simplegoactor.client.RoomValidateOpenResp.verify|verify} messages.
             * @param message RoomValidateOpenResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomValidateOpenResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomValidateOpenResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomValidateOpenResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomValidateOpenResp;

            /**
             * Decodes a RoomValidateOpenResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomValidateOpenResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomValidateOpenResp;

            /**
             * Verifies a RoomValidateOpenResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomValidateOpenResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomValidateOpenResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomValidateOpenResp;

            /**
             * Creates a plain object from a RoomValidateOpenResp message. Also converts values to other types if specified.
             * @param message RoomValidateOpenResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomValidateOpenResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomValidateOpenResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomValidateOpenResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomMyReq. */
        interface IRoomMyReq {
        }

        /** Represents a RoomMyReq. */
        class RoomMyReq implements IRoomMyReq {

            /**
             * Constructs a new RoomMyReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomMyReq);

            /**
             * Creates a new RoomMyReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomMyReq instance
             */
            public static create(properties?: simplegoactor.client.IRoomMyReq): simplegoactor.client.RoomMyReq;

            /**
             * Encodes the specified RoomMyReq message. Does not implicitly {@link simplegoactor.client.RoomMyReq.verify|verify} messages.
             * @param message RoomMyReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomMyReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomMyReq message, length delimited. Does not implicitly {@link simplegoactor.client.RoomMyReq.verify|verify} messages.
             * @param message RoomMyReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomMyReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomMyReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomMyReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomMyReq;

            /**
             * Decodes a RoomMyReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomMyReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomMyReq;

            /**
             * Verifies a RoomMyReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomMyReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomMyReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomMyReq;

            /**
             * Creates a plain object from a RoomMyReq message. Also converts values to other types if specified.
             * @param message RoomMyReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomMyReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomMyReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomMyReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomMyResp. */
        interface IRoomMyResp {

            /** RoomMyResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** RoomMyResp room */
            room?: (simplegoactor.client.IRoomInfo|null);
        }

        /** Represents a RoomMyResp. */
        class RoomMyResp implements IRoomMyResp {

            /**
             * Constructs a new RoomMyResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomMyResp);

            /** RoomMyResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** RoomMyResp room. */
            public room?: (simplegoactor.client.IRoomInfo|null);

            /**
             * Creates a new RoomMyResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomMyResp instance
             */
            public static create(properties?: simplegoactor.client.IRoomMyResp): simplegoactor.client.RoomMyResp;

            /**
             * Encodes the specified RoomMyResp message. Does not implicitly {@link simplegoactor.client.RoomMyResp.verify|verify} messages.
             * @param message RoomMyResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomMyResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomMyResp message, length delimited. Does not implicitly {@link simplegoactor.client.RoomMyResp.verify|verify} messages.
             * @param message RoomMyResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomMyResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomMyResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomMyResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomMyResp;

            /**
             * Decodes a RoomMyResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomMyResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomMyResp;

            /**
             * Verifies a RoomMyResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomMyResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomMyResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomMyResp;

            /**
             * Creates a plain object from a RoomMyResp message. Also converts values to other types if specified.
             * @param message RoomMyResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomMyResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomMyResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomMyResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomInviteReq. */
        interface IRoomInviteReq {

            /** RoomInviteReq toPlayerId */
            toPlayerId?: (number|Long|null);

            /** RoomInviteReq teamType */
            teamType?: (simplegoactor.client.TeamType|null);
        }

        /** Represents a RoomInviteReq. */
        class RoomInviteReq implements IRoomInviteReq {

            /**
             * Constructs a new RoomInviteReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomInviteReq);

            /** RoomInviteReq toPlayerId. */
            public toPlayerId: (number|Long);

            /** RoomInviteReq teamType. */
            public teamType: simplegoactor.client.TeamType;

            /**
             * Creates a new RoomInviteReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomInviteReq instance
             */
            public static create(properties?: simplegoactor.client.IRoomInviteReq): simplegoactor.client.RoomInviteReq;

            /**
             * Encodes the specified RoomInviteReq message. Does not implicitly {@link simplegoactor.client.RoomInviteReq.verify|verify} messages.
             * @param message RoomInviteReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomInviteReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomInviteReq message, length delimited. Does not implicitly {@link simplegoactor.client.RoomInviteReq.verify|verify} messages.
             * @param message RoomInviteReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomInviteReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomInviteReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomInviteReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomInviteReq;

            /**
             * Decodes a RoomInviteReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomInviteReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomInviteReq;

            /**
             * Verifies a RoomInviteReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomInviteReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomInviteReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomInviteReq;

            /**
             * Creates a plain object from a RoomInviteReq message. Also converts values to other types if specified.
             * @param message RoomInviteReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomInviteReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomInviteReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomInviteReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomInviteResp. */
        interface IRoomInviteResp {

            /** RoomInviteResp code */
            code?: (simplegoactor.client.ErrorCode|null);
        }

        /** Represents a RoomInviteResp. */
        class RoomInviteResp implements IRoomInviteResp {

            /**
             * Constructs a new RoomInviteResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomInviteResp);

            /** RoomInviteResp code. */
            public code: simplegoactor.client.ErrorCode;

            /**
             * Creates a new RoomInviteResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomInviteResp instance
             */
            public static create(properties?: simplegoactor.client.IRoomInviteResp): simplegoactor.client.RoomInviteResp;

            /**
             * Encodes the specified RoomInviteResp message. Does not implicitly {@link simplegoactor.client.RoomInviteResp.verify|verify} messages.
             * @param message RoomInviteResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomInviteResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomInviteResp message, length delimited. Does not implicitly {@link simplegoactor.client.RoomInviteResp.verify|verify} messages.
             * @param message RoomInviteResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomInviteResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomInviteResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomInviteResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomInviteResp;

            /**
             * Decodes a RoomInviteResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomInviteResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomInviteResp;

            /**
             * Verifies a RoomInviteResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomInviteResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomInviteResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomInviteResp;

            /**
             * Creates a plain object from a RoomInviteResp message. Also converts values to other types if specified.
             * @param message RoomInviteResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomInviteResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomInviteResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomInviteResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomInvitePush. */
        interface IRoomInvitePush {

            /** RoomInvitePush roomId */
            roomId?: (number|Long|null);

            /** RoomInvitePush fromPlayerId */
            fromPlayerId?: (number|Long|null);

            /** RoomInvitePush fromNickname */
            fromNickname?: (string|null);

            /** RoomInvitePush teamType */
            teamType?: (simplegoactor.client.TeamType|null);
        }

        /** Represents a RoomInvitePush. */
        class RoomInvitePush implements IRoomInvitePush {

            /**
             * Constructs a new RoomInvitePush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomInvitePush);

            /** RoomInvitePush roomId. */
            public roomId: (number|Long);

            /** RoomInvitePush fromPlayerId. */
            public fromPlayerId: (number|Long);

            /** RoomInvitePush fromNickname. */
            public fromNickname: string;

            /** RoomInvitePush teamType. */
            public teamType: simplegoactor.client.TeamType;

            /**
             * Creates a new RoomInvitePush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomInvitePush instance
             */
            public static create(properties?: simplegoactor.client.IRoomInvitePush): simplegoactor.client.RoomInvitePush;

            /**
             * Encodes the specified RoomInvitePush message. Does not implicitly {@link simplegoactor.client.RoomInvitePush.verify|verify} messages.
             * @param message RoomInvitePush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomInvitePush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomInvitePush message, length delimited. Does not implicitly {@link simplegoactor.client.RoomInvitePush.verify|verify} messages.
             * @param message RoomInvitePush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomInvitePush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomInvitePush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomInvitePush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomInvitePush;

            /**
             * Decodes a RoomInvitePush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomInvitePush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomInvitePush;

            /**
             * Verifies a RoomInvitePush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomInvitePush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomInvitePush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomInvitePush;

            /**
             * Creates a plain object from a RoomInvitePush message. Also converts values to other types if specified.
             * @param message RoomInvitePush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomInvitePush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomInvitePush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomInvitePush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomInviteReplyReq. */
        interface IRoomInviteReplyReq {

            /** RoomInviteReplyReq roomId */
            roomId?: (number|Long|null);

            /** RoomInviteReplyReq fromPlayerId */
            fromPlayerId?: (number|Long|null);

            /** RoomInviteReplyReq teamType */
            teamType?: (simplegoactor.client.TeamType|null);

            /** RoomInviteReplyReq accept */
            accept?: (boolean|null);
        }

        /** Represents a RoomInviteReplyReq. */
        class RoomInviteReplyReq implements IRoomInviteReplyReq {

            /**
             * Constructs a new RoomInviteReplyReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomInviteReplyReq);

            /** RoomInviteReplyReq roomId. */
            public roomId: (number|Long);

            /** RoomInviteReplyReq fromPlayerId. */
            public fromPlayerId: (number|Long);

            /** RoomInviteReplyReq teamType. */
            public teamType: simplegoactor.client.TeamType;

            /** RoomInviteReplyReq accept. */
            public accept: boolean;

            /**
             * Creates a new RoomInviteReplyReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomInviteReplyReq instance
             */
            public static create(properties?: simplegoactor.client.IRoomInviteReplyReq): simplegoactor.client.RoomInviteReplyReq;

            /**
             * Encodes the specified RoomInviteReplyReq message. Does not implicitly {@link simplegoactor.client.RoomInviteReplyReq.verify|verify} messages.
             * @param message RoomInviteReplyReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomInviteReplyReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomInviteReplyReq message, length delimited. Does not implicitly {@link simplegoactor.client.RoomInviteReplyReq.verify|verify} messages.
             * @param message RoomInviteReplyReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomInviteReplyReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomInviteReplyReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomInviteReplyReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomInviteReplyReq;

            /**
             * Decodes a RoomInviteReplyReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomInviteReplyReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomInviteReplyReq;

            /**
             * Verifies a RoomInviteReplyReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomInviteReplyReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomInviteReplyReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomInviteReplyReq;

            /**
             * Creates a plain object from a RoomInviteReplyReq message. Also converts values to other types if specified.
             * @param message RoomInviteReplyReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomInviteReplyReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomInviteReplyReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomInviteReplyReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomInviteReplyResp. */
        interface IRoomInviteReplyResp {

            /** RoomInviteReplyResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** RoomInviteReplyResp room */
            room?: (simplegoactor.client.IRoomInfo|null);
        }

        /** Represents a RoomInviteReplyResp. */
        class RoomInviteReplyResp implements IRoomInviteReplyResp {

            /**
             * Constructs a new RoomInviteReplyResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomInviteReplyResp);

            /** RoomInviteReplyResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** RoomInviteReplyResp room. */
            public room?: (simplegoactor.client.IRoomInfo|null);

            /**
             * Creates a new RoomInviteReplyResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomInviteReplyResp instance
             */
            public static create(properties?: simplegoactor.client.IRoomInviteReplyResp): simplegoactor.client.RoomInviteReplyResp;

            /**
             * Encodes the specified RoomInviteReplyResp message. Does not implicitly {@link simplegoactor.client.RoomInviteReplyResp.verify|verify} messages.
             * @param message RoomInviteReplyResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomInviteReplyResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomInviteReplyResp message, length delimited. Does not implicitly {@link simplegoactor.client.RoomInviteReplyResp.verify|verify} messages.
             * @param message RoomInviteReplyResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomInviteReplyResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomInviteReplyResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomInviteReplyResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomInviteReplyResp;

            /**
             * Decodes a RoomInviteReplyResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomInviteReplyResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomInviteReplyResp;

            /**
             * Verifies a RoomInviteReplyResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomInviteReplyResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomInviteReplyResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomInviteReplyResp;

            /**
             * Creates a plain object from a RoomInviteReplyResp message. Also converts values to other types if specified.
             * @param message RoomInviteReplyResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomInviteReplyResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomInviteReplyResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomInviteReplyResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomApplyJoinReq. */
        interface IRoomApplyJoinReq {

            /** RoomApplyJoinReq roomId */
            roomId?: (number|Long|null);
        }

        /** Represents a RoomApplyJoinReq. */
        class RoomApplyJoinReq implements IRoomApplyJoinReq {

            /**
             * Constructs a new RoomApplyJoinReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomApplyJoinReq);

            /** RoomApplyJoinReq roomId. */
            public roomId: (number|Long);

            /**
             * Creates a new RoomApplyJoinReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomApplyJoinReq instance
             */
            public static create(properties?: simplegoactor.client.IRoomApplyJoinReq): simplegoactor.client.RoomApplyJoinReq;

            /**
             * Encodes the specified RoomApplyJoinReq message. Does not implicitly {@link simplegoactor.client.RoomApplyJoinReq.verify|verify} messages.
             * @param message RoomApplyJoinReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomApplyJoinReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomApplyJoinReq message, length delimited. Does not implicitly {@link simplegoactor.client.RoomApplyJoinReq.verify|verify} messages.
             * @param message RoomApplyJoinReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomApplyJoinReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomApplyJoinReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomApplyJoinReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomApplyJoinReq;

            /**
             * Decodes a RoomApplyJoinReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomApplyJoinReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomApplyJoinReq;

            /**
             * Verifies a RoomApplyJoinReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomApplyJoinReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomApplyJoinReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomApplyJoinReq;

            /**
             * Creates a plain object from a RoomApplyJoinReq message. Also converts values to other types if specified.
             * @param message RoomApplyJoinReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomApplyJoinReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomApplyJoinReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomApplyJoinReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomApplyJoinResp. */
        interface IRoomApplyJoinResp {

            /** RoomApplyJoinResp code */
            code?: (simplegoactor.client.ErrorCode|null);
        }

        /** Represents a RoomApplyJoinResp. */
        class RoomApplyJoinResp implements IRoomApplyJoinResp {

            /**
             * Constructs a new RoomApplyJoinResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomApplyJoinResp);

            /** RoomApplyJoinResp code. */
            public code: simplegoactor.client.ErrorCode;

            /**
             * Creates a new RoomApplyJoinResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomApplyJoinResp instance
             */
            public static create(properties?: simplegoactor.client.IRoomApplyJoinResp): simplegoactor.client.RoomApplyJoinResp;

            /**
             * Encodes the specified RoomApplyJoinResp message. Does not implicitly {@link simplegoactor.client.RoomApplyJoinResp.verify|verify} messages.
             * @param message RoomApplyJoinResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomApplyJoinResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomApplyJoinResp message, length delimited. Does not implicitly {@link simplegoactor.client.RoomApplyJoinResp.verify|verify} messages.
             * @param message RoomApplyJoinResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomApplyJoinResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomApplyJoinResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomApplyJoinResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomApplyJoinResp;

            /**
             * Decodes a RoomApplyJoinResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomApplyJoinResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomApplyJoinResp;

            /**
             * Verifies a RoomApplyJoinResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomApplyJoinResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomApplyJoinResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomApplyJoinResp;

            /**
             * Creates a plain object from a RoomApplyJoinResp message. Also converts values to other types if specified.
             * @param message RoomApplyJoinResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomApplyJoinResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomApplyJoinResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomApplyJoinResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomApplyJoinPush. */
        interface IRoomApplyJoinPush {

            /** RoomApplyJoinPush roomId */
            roomId?: (number|Long|null);

            /** RoomApplyJoinPush fromPlayerId */
            fromPlayerId?: (number|Long|null);

            /** RoomApplyJoinPush fromNickname */
            fromNickname?: (string|null);
        }

        /** Represents a RoomApplyJoinPush. */
        class RoomApplyJoinPush implements IRoomApplyJoinPush {

            /**
             * Constructs a new RoomApplyJoinPush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomApplyJoinPush);

            /** RoomApplyJoinPush roomId. */
            public roomId: (number|Long);

            /** RoomApplyJoinPush fromPlayerId. */
            public fromPlayerId: (number|Long);

            /** RoomApplyJoinPush fromNickname. */
            public fromNickname: string;

            /**
             * Creates a new RoomApplyJoinPush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomApplyJoinPush instance
             */
            public static create(properties?: simplegoactor.client.IRoomApplyJoinPush): simplegoactor.client.RoomApplyJoinPush;

            /**
             * Encodes the specified RoomApplyJoinPush message. Does not implicitly {@link simplegoactor.client.RoomApplyJoinPush.verify|verify} messages.
             * @param message RoomApplyJoinPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomApplyJoinPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomApplyJoinPush message, length delimited. Does not implicitly {@link simplegoactor.client.RoomApplyJoinPush.verify|verify} messages.
             * @param message RoomApplyJoinPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomApplyJoinPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomApplyJoinPush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomApplyJoinPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomApplyJoinPush;

            /**
             * Decodes a RoomApplyJoinPush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomApplyJoinPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomApplyJoinPush;

            /**
             * Verifies a RoomApplyJoinPush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomApplyJoinPush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomApplyJoinPush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomApplyJoinPush;

            /**
             * Creates a plain object from a RoomApplyJoinPush message. Also converts values to other types if specified.
             * @param message RoomApplyJoinPush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomApplyJoinPush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomApplyJoinPush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomApplyJoinPush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomApplyReplyReq. */
        interface IRoomApplyReplyReq {

            /** RoomApplyReplyReq roomId */
            roomId?: (number|Long|null);

            /** RoomApplyReplyReq fromPlayerId */
            fromPlayerId?: (number|Long|null);

            /** RoomApplyReplyReq accept */
            accept?: (boolean|null);

            /** RoomApplyReplyReq teamType */
            teamType?: (simplegoactor.client.TeamType|null);
        }

        /** Represents a RoomApplyReplyReq. */
        class RoomApplyReplyReq implements IRoomApplyReplyReq {

            /**
             * Constructs a new RoomApplyReplyReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomApplyReplyReq);

            /** RoomApplyReplyReq roomId. */
            public roomId: (number|Long);

            /** RoomApplyReplyReq fromPlayerId. */
            public fromPlayerId: (number|Long);

            /** RoomApplyReplyReq accept. */
            public accept: boolean;

            /** RoomApplyReplyReq teamType. */
            public teamType: simplegoactor.client.TeamType;

            /**
             * Creates a new RoomApplyReplyReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomApplyReplyReq instance
             */
            public static create(properties?: simplegoactor.client.IRoomApplyReplyReq): simplegoactor.client.RoomApplyReplyReq;

            /**
             * Encodes the specified RoomApplyReplyReq message. Does not implicitly {@link simplegoactor.client.RoomApplyReplyReq.verify|verify} messages.
             * @param message RoomApplyReplyReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomApplyReplyReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomApplyReplyReq message, length delimited. Does not implicitly {@link simplegoactor.client.RoomApplyReplyReq.verify|verify} messages.
             * @param message RoomApplyReplyReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomApplyReplyReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomApplyReplyReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomApplyReplyReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomApplyReplyReq;

            /**
             * Decodes a RoomApplyReplyReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomApplyReplyReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomApplyReplyReq;

            /**
             * Verifies a RoomApplyReplyReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomApplyReplyReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomApplyReplyReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomApplyReplyReq;

            /**
             * Creates a plain object from a RoomApplyReplyReq message. Also converts values to other types if specified.
             * @param message RoomApplyReplyReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomApplyReplyReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomApplyReplyReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomApplyReplyReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomApplyReplyResp. */
        interface IRoomApplyReplyResp {

            /** RoomApplyReplyResp code */
            code?: (simplegoactor.client.ErrorCode|null);
        }

        /** Represents a RoomApplyReplyResp. */
        class RoomApplyReplyResp implements IRoomApplyReplyResp {

            /**
             * Constructs a new RoomApplyReplyResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomApplyReplyResp);

            /** RoomApplyReplyResp code. */
            public code: simplegoactor.client.ErrorCode;

            /**
             * Creates a new RoomApplyReplyResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomApplyReplyResp instance
             */
            public static create(properties?: simplegoactor.client.IRoomApplyReplyResp): simplegoactor.client.RoomApplyReplyResp;

            /**
             * Encodes the specified RoomApplyReplyResp message. Does not implicitly {@link simplegoactor.client.RoomApplyReplyResp.verify|verify} messages.
             * @param message RoomApplyReplyResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomApplyReplyResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomApplyReplyResp message, length delimited. Does not implicitly {@link simplegoactor.client.RoomApplyReplyResp.verify|verify} messages.
             * @param message RoomApplyReplyResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomApplyReplyResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomApplyReplyResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomApplyReplyResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomApplyReplyResp;

            /**
             * Decodes a RoomApplyReplyResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomApplyReplyResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomApplyReplyResp;

            /**
             * Verifies a RoomApplyReplyResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomApplyReplyResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomApplyReplyResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomApplyReplyResp;

            /**
             * Creates a plain object from a RoomApplyReplyResp message. Also converts values to other types if specified.
             * @param message RoomApplyReplyResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomApplyReplyResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomApplyReplyResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomApplyReplyResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomKickReq. */
        interface IRoomKickReq {

            /** RoomKickReq targetPlayerId */
            targetPlayerId?: (number|Long|null);
        }

        /** Represents a RoomKickReq. */
        class RoomKickReq implements IRoomKickReq {

            /**
             * Constructs a new RoomKickReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomKickReq);

            /** RoomKickReq targetPlayerId. */
            public targetPlayerId: (number|Long);

            /**
             * Creates a new RoomKickReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomKickReq instance
             */
            public static create(properties?: simplegoactor.client.IRoomKickReq): simplegoactor.client.RoomKickReq;

            /**
             * Encodes the specified RoomKickReq message. Does not implicitly {@link simplegoactor.client.RoomKickReq.verify|verify} messages.
             * @param message RoomKickReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomKickReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomKickReq message, length delimited. Does not implicitly {@link simplegoactor.client.RoomKickReq.verify|verify} messages.
             * @param message RoomKickReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomKickReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomKickReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomKickReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomKickReq;

            /**
             * Decodes a RoomKickReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomKickReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomKickReq;

            /**
             * Verifies a RoomKickReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomKickReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomKickReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomKickReq;

            /**
             * Creates a plain object from a RoomKickReq message. Also converts values to other types if specified.
             * @param message RoomKickReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomKickReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomKickReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomKickReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomKickResp. */
        interface IRoomKickResp {

            /** RoomKickResp code */
            code?: (simplegoactor.client.ErrorCode|null);
        }

        /** Represents a RoomKickResp. */
        class RoomKickResp implements IRoomKickResp {

            /**
             * Constructs a new RoomKickResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomKickResp);

            /** RoomKickResp code. */
            public code: simplegoactor.client.ErrorCode;

            /**
             * Creates a new RoomKickResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomKickResp instance
             */
            public static create(properties?: simplegoactor.client.IRoomKickResp): simplegoactor.client.RoomKickResp;

            /**
             * Encodes the specified RoomKickResp message. Does not implicitly {@link simplegoactor.client.RoomKickResp.verify|verify} messages.
             * @param message RoomKickResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomKickResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomKickResp message, length delimited. Does not implicitly {@link simplegoactor.client.RoomKickResp.verify|verify} messages.
             * @param message RoomKickResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomKickResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomKickResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomKickResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomKickResp;

            /**
             * Decodes a RoomKickResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomKickResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomKickResp;

            /**
             * Verifies a RoomKickResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomKickResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomKickResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomKickResp;

            /**
             * Creates a plain object from a RoomKickResp message. Also converts values to other types if specified.
             * @param message RoomKickResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomKickResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomKickResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomKickResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomLeaveReq. */
        interface IRoomLeaveReq {
        }

        /** Represents a RoomLeaveReq. */
        class RoomLeaveReq implements IRoomLeaveReq {

            /**
             * Constructs a new RoomLeaveReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomLeaveReq);

            /**
             * Creates a new RoomLeaveReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomLeaveReq instance
             */
            public static create(properties?: simplegoactor.client.IRoomLeaveReq): simplegoactor.client.RoomLeaveReq;

            /**
             * Encodes the specified RoomLeaveReq message. Does not implicitly {@link simplegoactor.client.RoomLeaveReq.verify|verify} messages.
             * @param message RoomLeaveReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomLeaveReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomLeaveReq message, length delimited. Does not implicitly {@link simplegoactor.client.RoomLeaveReq.verify|verify} messages.
             * @param message RoomLeaveReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomLeaveReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomLeaveReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomLeaveReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomLeaveReq;

            /**
             * Decodes a RoomLeaveReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomLeaveReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomLeaveReq;

            /**
             * Verifies a RoomLeaveReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomLeaveReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomLeaveReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomLeaveReq;

            /**
             * Creates a plain object from a RoomLeaveReq message. Also converts values to other types if specified.
             * @param message RoomLeaveReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomLeaveReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomLeaveReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomLeaveReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomLeaveResp. */
        interface IRoomLeaveResp {

            /** RoomLeaveResp code */
            code?: (simplegoactor.client.ErrorCode|null);
        }

        /** Represents a RoomLeaveResp. */
        class RoomLeaveResp implements IRoomLeaveResp {

            /**
             * Constructs a new RoomLeaveResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomLeaveResp);

            /** RoomLeaveResp code. */
            public code: simplegoactor.client.ErrorCode;

            /**
             * Creates a new RoomLeaveResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomLeaveResp instance
             */
            public static create(properties?: simplegoactor.client.IRoomLeaveResp): simplegoactor.client.RoomLeaveResp;

            /**
             * Encodes the specified RoomLeaveResp message. Does not implicitly {@link simplegoactor.client.RoomLeaveResp.verify|verify} messages.
             * @param message RoomLeaveResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomLeaveResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomLeaveResp message, length delimited. Does not implicitly {@link simplegoactor.client.RoomLeaveResp.verify|verify} messages.
             * @param message RoomLeaveResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomLeaveResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomLeaveResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomLeaveResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomLeaveResp;

            /**
             * Decodes a RoomLeaveResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomLeaveResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomLeaveResp;

            /**
             * Verifies a RoomLeaveResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomLeaveResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomLeaveResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomLeaveResp;

            /**
             * Creates a plain object from a RoomLeaveResp message. Also converts values to other types if specified.
             * @param message RoomLeaveResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomLeaveResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomLeaveResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomLeaveResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomStartGameReq. */
        interface IRoomStartGameReq {

            /** RoomStartGameReq isMatchOther */
            isMatchOther?: (boolean|null);
        }

        /** Represents a RoomStartGameReq. */
        class RoomStartGameReq implements IRoomStartGameReq {

            /**
             * Constructs a new RoomStartGameReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomStartGameReq);

            /** RoomStartGameReq isMatchOther. */
            public isMatchOther: boolean;

            /**
             * Creates a new RoomStartGameReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomStartGameReq instance
             */
            public static create(properties?: simplegoactor.client.IRoomStartGameReq): simplegoactor.client.RoomStartGameReq;

            /**
             * Encodes the specified RoomStartGameReq message. Does not implicitly {@link simplegoactor.client.RoomStartGameReq.verify|verify} messages.
             * @param message RoomStartGameReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomStartGameReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomStartGameReq message, length delimited. Does not implicitly {@link simplegoactor.client.RoomStartGameReq.verify|verify} messages.
             * @param message RoomStartGameReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomStartGameReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomStartGameReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomStartGameReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomStartGameReq;

            /**
             * Decodes a RoomStartGameReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomStartGameReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomStartGameReq;

            /**
             * Verifies a RoomStartGameReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomStartGameReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomStartGameReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomStartGameReq;

            /**
             * Creates a plain object from a RoomStartGameReq message. Also converts values to other types if specified.
             * @param message RoomStartGameReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomStartGameReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomStartGameReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomStartGameReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomStartGameResp. */
        interface IRoomStartGameResp {

            /** RoomStartGameResp code */
            code?: (simplegoactor.client.ErrorCode|null);
        }

        /** Represents a RoomStartGameResp. */
        class RoomStartGameResp implements IRoomStartGameResp {

            /**
             * Constructs a new RoomStartGameResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomStartGameResp);

            /** RoomStartGameResp code. */
            public code: simplegoactor.client.ErrorCode;

            /**
             * Creates a new RoomStartGameResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomStartGameResp instance
             */
            public static create(properties?: simplegoactor.client.IRoomStartGameResp): simplegoactor.client.RoomStartGameResp;

            /**
             * Encodes the specified RoomStartGameResp message. Does not implicitly {@link simplegoactor.client.RoomStartGameResp.verify|verify} messages.
             * @param message RoomStartGameResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomStartGameResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomStartGameResp message, length delimited. Does not implicitly {@link simplegoactor.client.RoomStartGameResp.verify|verify} messages.
             * @param message RoomStartGameResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomStartGameResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomStartGameResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomStartGameResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomStartGameResp;

            /**
             * Decodes a RoomStartGameResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomStartGameResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomStartGameResp;

            /**
             * Verifies a RoomStartGameResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomStartGameResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomStartGameResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomStartGameResp;

            /**
             * Creates a plain object from a RoomStartGameResp message. Also converts values to other types if specified.
             * @param message RoomStartGameResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomStartGameResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomStartGameResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomStartGameResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a MatchStartReq. */
        interface IMatchStartReq {

            /** MatchStartReq matchType */
            matchType?: (simplegoactor.client.MatchType|null);
        }

        /** Represents a MatchStartReq. */
        class MatchStartReq implements IMatchStartReq {

            /**
             * Constructs a new MatchStartReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IMatchStartReq);

            /** MatchStartReq matchType. */
            public matchType: simplegoactor.client.MatchType;

            /**
             * Creates a new MatchStartReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns MatchStartReq instance
             */
            public static create(properties?: simplegoactor.client.IMatchStartReq): simplegoactor.client.MatchStartReq;

            /**
             * Encodes the specified MatchStartReq message. Does not implicitly {@link simplegoactor.client.MatchStartReq.verify|verify} messages.
             * @param message MatchStartReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IMatchStartReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified MatchStartReq message, length delimited. Does not implicitly {@link simplegoactor.client.MatchStartReq.verify|verify} messages.
             * @param message MatchStartReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IMatchStartReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a MatchStartReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns MatchStartReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.MatchStartReq;

            /**
             * Decodes a MatchStartReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns MatchStartReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.MatchStartReq;

            /**
             * Verifies a MatchStartReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a MatchStartReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns MatchStartReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.MatchStartReq;

            /**
             * Creates a plain object from a MatchStartReq message. Also converts values to other types if specified.
             * @param message MatchStartReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.MatchStartReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this MatchStartReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for MatchStartReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a MatchStartResp. */
        interface IMatchStartResp {

            /** MatchStartResp code */
            code?: (simplegoactor.client.ErrorCode|null);
        }

        /** Represents a MatchStartResp. */
        class MatchStartResp implements IMatchStartResp {

            /**
             * Constructs a new MatchStartResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IMatchStartResp);

            /** MatchStartResp code. */
            public code: simplegoactor.client.ErrorCode;

            /**
             * Creates a new MatchStartResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns MatchStartResp instance
             */
            public static create(properties?: simplegoactor.client.IMatchStartResp): simplegoactor.client.MatchStartResp;

            /**
             * Encodes the specified MatchStartResp message. Does not implicitly {@link simplegoactor.client.MatchStartResp.verify|verify} messages.
             * @param message MatchStartResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IMatchStartResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified MatchStartResp message, length delimited. Does not implicitly {@link simplegoactor.client.MatchStartResp.verify|verify} messages.
             * @param message MatchStartResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IMatchStartResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a MatchStartResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns MatchStartResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.MatchStartResp;

            /**
             * Decodes a MatchStartResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns MatchStartResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.MatchStartResp;

            /**
             * Verifies a MatchStartResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a MatchStartResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns MatchStartResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.MatchStartResp;

            /**
             * Creates a plain object from a MatchStartResp message. Also converts values to other types if specified.
             * @param message MatchStartResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.MatchStartResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this MatchStartResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for MatchStartResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a MatchCancelReq. */
        interface IMatchCancelReq {
        }

        /** Represents a MatchCancelReq. */
        class MatchCancelReq implements IMatchCancelReq {

            /**
             * Constructs a new MatchCancelReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IMatchCancelReq);

            /**
             * Creates a new MatchCancelReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns MatchCancelReq instance
             */
            public static create(properties?: simplegoactor.client.IMatchCancelReq): simplegoactor.client.MatchCancelReq;

            /**
             * Encodes the specified MatchCancelReq message. Does not implicitly {@link simplegoactor.client.MatchCancelReq.verify|verify} messages.
             * @param message MatchCancelReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IMatchCancelReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified MatchCancelReq message, length delimited. Does not implicitly {@link simplegoactor.client.MatchCancelReq.verify|verify} messages.
             * @param message MatchCancelReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IMatchCancelReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a MatchCancelReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns MatchCancelReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.MatchCancelReq;

            /**
             * Decodes a MatchCancelReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns MatchCancelReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.MatchCancelReq;

            /**
             * Verifies a MatchCancelReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a MatchCancelReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns MatchCancelReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.MatchCancelReq;

            /**
             * Creates a plain object from a MatchCancelReq message. Also converts values to other types if specified.
             * @param message MatchCancelReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.MatchCancelReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this MatchCancelReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for MatchCancelReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a MatchCancelResp. */
        interface IMatchCancelResp {

            /** MatchCancelResp code */
            code?: (simplegoactor.client.ErrorCode|null);
        }

        /** Represents a MatchCancelResp. */
        class MatchCancelResp implements IMatchCancelResp {

            /**
             * Constructs a new MatchCancelResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IMatchCancelResp);

            /** MatchCancelResp code. */
            public code: simplegoactor.client.ErrorCode;

            /**
             * Creates a new MatchCancelResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns MatchCancelResp instance
             */
            public static create(properties?: simplegoactor.client.IMatchCancelResp): simplegoactor.client.MatchCancelResp;

            /**
             * Encodes the specified MatchCancelResp message. Does not implicitly {@link simplegoactor.client.MatchCancelResp.verify|verify} messages.
             * @param message MatchCancelResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IMatchCancelResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified MatchCancelResp message, length delimited. Does not implicitly {@link simplegoactor.client.MatchCancelResp.verify|verify} messages.
             * @param message MatchCancelResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IMatchCancelResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a MatchCancelResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns MatchCancelResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.MatchCancelResp;

            /**
             * Decodes a MatchCancelResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns MatchCancelResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.MatchCancelResp;

            /**
             * Verifies a MatchCancelResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a MatchCancelResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns MatchCancelResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.MatchCancelResp;

            /**
             * Creates a plain object from a MatchCancelResp message. Also converts values to other types if specified.
             * @param message MatchCancelResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.MatchCancelResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this MatchCancelResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for MatchCancelResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a ReconnectBattleReq. */
        interface IReconnectBattleReq {

            /** ReconnectBattleReq roomId */
            roomId?: (number|Long|null);
        }

        /** Represents a ReconnectBattleReq. */
        class ReconnectBattleReq implements IReconnectBattleReq {

            /**
             * Constructs a new ReconnectBattleReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IReconnectBattleReq);

            /** ReconnectBattleReq roomId. */
            public roomId: (number|Long);

            /**
             * Creates a new ReconnectBattleReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns ReconnectBattleReq instance
             */
            public static create(properties?: simplegoactor.client.IReconnectBattleReq): simplegoactor.client.ReconnectBattleReq;

            /**
             * Encodes the specified ReconnectBattleReq message. Does not implicitly {@link simplegoactor.client.ReconnectBattleReq.verify|verify} messages.
             * @param message ReconnectBattleReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IReconnectBattleReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified ReconnectBattleReq message, length delimited. Does not implicitly {@link simplegoactor.client.ReconnectBattleReq.verify|verify} messages.
             * @param message ReconnectBattleReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IReconnectBattleReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a ReconnectBattleReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns ReconnectBattleReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.ReconnectBattleReq;

            /**
             * Decodes a ReconnectBattleReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns ReconnectBattleReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.ReconnectBattleReq;

            /**
             * Verifies a ReconnectBattleReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a ReconnectBattleReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns ReconnectBattleReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.ReconnectBattleReq;

            /**
             * Creates a plain object from a ReconnectBattleReq message. Also converts values to other types if specified.
             * @param message ReconnectBattleReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.ReconnectBattleReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this ReconnectBattleReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for ReconnectBattleReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a ReconnectBattleResp. */
        interface IReconnectBattleResp {

            /** ReconnectBattleResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** ReconnectBattleResp room */
            room?: (simplegoactor.client.IRoomInfo|null);

            /** ReconnectBattleResp clearLocalFrameCache */
            clearLocalFrameCache?: (boolean|null);
        }

        /** Represents a ReconnectBattleResp. */
        class ReconnectBattleResp implements IReconnectBattleResp {

            /**
             * Constructs a new ReconnectBattleResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IReconnectBattleResp);

            /** ReconnectBattleResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** ReconnectBattleResp room. */
            public room?: (simplegoactor.client.IRoomInfo|null);

            /** ReconnectBattleResp clearLocalFrameCache. */
            public clearLocalFrameCache: boolean;

            /**
             * Creates a new ReconnectBattleResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns ReconnectBattleResp instance
             */
            public static create(properties?: simplegoactor.client.IReconnectBattleResp): simplegoactor.client.ReconnectBattleResp;

            /**
             * Encodes the specified ReconnectBattleResp message. Does not implicitly {@link simplegoactor.client.ReconnectBattleResp.verify|verify} messages.
             * @param message ReconnectBattleResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IReconnectBattleResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified ReconnectBattleResp message, length delimited. Does not implicitly {@link simplegoactor.client.ReconnectBattleResp.verify|verify} messages.
             * @param message ReconnectBattleResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IReconnectBattleResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a ReconnectBattleResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns ReconnectBattleResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.ReconnectBattleResp;

            /**
             * Decodes a ReconnectBattleResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns ReconnectBattleResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.ReconnectBattleResp;

            /**
             * Verifies a ReconnectBattleResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a ReconnectBattleResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns ReconnectBattleResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.ReconnectBattleResp;

            /**
             * Creates a plain object from a ReconnectBattleResp message. Also converts values to other types if specified.
             * @param message ReconnectBattleResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.ReconnectBattleResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this ReconnectBattleResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for ReconnectBattleResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RoomStatePush. */
        interface IRoomStatePush {

            /** RoomStatePush room */
            room?: (simplegoactor.client.IRoomInfo|null);

            /** RoomStatePush notice */
            notice?: (string|null);
        }

        /** Represents a RoomStatePush. */
        class RoomStatePush implements IRoomStatePush {

            /**
             * Constructs a new RoomStatePush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRoomStatePush);

            /** RoomStatePush room. */
            public room?: (simplegoactor.client.IRoomInfo|null);

            /** RoomStatePush notice. */
            public notice: string;

            /**
             * Creates a new RoomStatePush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RoomStatePush instance
             */
            public static create(properties?: simplegoactor.client.IRoomStatePush): simplegoactor.client.RoomStatePush;

            /**
             * Encodes the specified RoomStatePush message. Does not implicitly {@link simplegoactor.client.RoomStatePush.verify|verify} messages.
             * @param message RoomStatePush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRoomStatePush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RoomStatePush message, length delimited. Does not implicitly {@link simplegoactor.client.RoomStatePush.verify|verify} messages.
             * @param message RoomStatePush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRoomStatePush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RoomStatePush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RoomStatePush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RoomStatePush;

            /**
             * Decodes a RoomStatePush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RoomStatePush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RoomStatePush;

            /**
             * Verifies a RoomStatePush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RoomStatePush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RoomStatePush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RoomStatePush;

            /**
             * Creates a plain object from a RoomStatePush message. Also converts values to other types if specified.
             * @param message RoomStatePush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RoomStatePush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RoomStatePush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RoomStatePush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a MatchSuccessPush. */
        interface IMatchSuccessPush {

            /** MatchSuccessPush room */
            room?: (simplegoactor.client.IRoomInfo|null);

            /** MatchSuccessPush clearLocalFrameCache */
            clearLocalFrameCache?: (boolean|null);
        }

        /** Represents a MatchSuccessPush. */
        class MatchSuccessPush implements IMatchSuccessPush {

            /**
             * Constructs a new MatchSuccessPush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IMatchSuccessPush);

            /** MatchSuccessPush room. */
            public room?: (simplegoactor.client.IRoomInfo|null);

            /** MatchSuccessPush clearLocalFrameCache. */
            public clearLocalFrameCache: boolean;

            /**
             * Creates a new MatchSuccessPush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns MatchSuccessPush instance
             */
            public static create(properties?: simplegoactor.client.IMatchSuccessPush): simplegoactor.client.MatchSuccessPush;

            /**
             * Encodes the specified MatchSuccessPush message. Does not implicitly {@link simplegoactor.client.MatchSuccessPush.verify|verify} messages.
             * @param message MatchSuccessPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IMatchSuccessPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified MatchSuccessPush message, length delimited. Does not implicitly {@link simplegoactor.client.MatchSuccessPush.verify|verify} messages.
             * @param message MatchSuccessPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IMatchSuccessPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a MatchSuccessPush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns MatchSuccessPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.MatchSuccessPush;

            /**
             * Decodes a MatchSuccessPush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns MatchSuccessPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.MatchSuccessPush;

            /**
             * Verifies a MatchSuccessPush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a MatchSuccessPush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns MatchSuccessPush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.MatchSuccessPush;

            /**
             * Creates a plain object from a MatchSuccessPush message. Also converts values to other types if specified.
             * @param message MatchSuccessPush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.MatchSuccessPush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this MatchSuccessPush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for MatchSuccessPush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BattlePercentReq. */
        interface IBattlePercentReq {

            /** BattlePercentReq percent */
            percent?: (number|null);
        }

        /** Represents a BattlePercentReq. */
        class BattlePercentReq implements IBattlePercentReq {

            /**
             * Constructs a new BattlePercentReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBattlePercentReq);

            /** BattlePercentReq percent. */
            public percent: number;

            /**
             * Creates a new BattlePercentReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BattlePercentReq instance
             */
            public static create(properties?: simplegoactor.client.IBattlePercentReq): simplegoactor.client.BattlePercentReq;

            /**
             * Encodes the specified BattlePercentReq message. Does not implicitly {@link simplegoactor.client.BattlePercentReq.verify|verify} messages.
             * @param message BattlePercentReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBattlePercentReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BattlePercentReq message, length delimited. Does not implicitly {@link simplegoactor.client.BattlePercentReq.verify|verify} messages.
             * @param message BattlePercentReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBattlePercentReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BattlePercentReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BattlePercentReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BattlePercentReq;

            /**
             * Decodes a BattlePercentReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BattlePercentReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BattlePercentReq;

            /**
             * Verifies a BattlePercentReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BattlePercentReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BattlePercentReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BattlePercentReq;

            /**
             * Creates a plain object from a BattlePercentReq message. Also converts values to other types if specified.
             * @param message BattlePercentReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BattlePercentReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BattlePercentReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BattlePercentReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BattlePercentPush. */
        interface IBattlePercentPush {

            /** BattlePercentPush userPercents */
            userPercents?: (simplegoactor.client.IPlayerLoadPercent[]|null);

            /** BattlePercentPush allUserLoadSuccess */
            allUserLoadSuccess?: (boolean|null);
        }

        /** Represents a BattlePercentPush. */
        class BattlePercentPush implements IBattlePercentPush {

            /**
             * Constructs a new BattlePercentPush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBattlePercentPush);

            /** BattlePercentPush userPercents. */
            public userPercents: simplegoactor.client.IPlayerLoadPercent[];

            /** BattlePercentPush allUserLoadSuccess. */
            public allUserLoadSuccess: boolean;

            /**
             * Creates a new BattlePercentPush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BattlePercentPush instance
             */
            public static create(properties?: simplegoactor.client.IBattlePercentPush): simplegoactor.client.BattlePercentPush;

            /**
             * Encodes the specified BattlePercentPush message. Does not implicitly {@link simplegoactor.client.BattlePercentPush.verify|verify} messages.
             * @param message BattlePercentPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBattlePercentPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BattlePercentPush message, length delimited. Does not implicitly {@link simplegoactor.client.BattlePercentPush.verify|verify} messages.
             * @param message BattlePercentPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBattlePercentPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BattlePercentPush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BattlePercentPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BattlePercentPush;

            /**
             * Decodes a BattlePercentPush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BattlePercentPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BattlePercentPush;

            /**
             * Verifies a BattlePercentPush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BattlePercentPush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BattlePercentPush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BattlePercentPush;

            /**
             * Creates a plain object from a BattlePercentPush message. Also converts values to other types if specified.
             * @param message BattlePercentPush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BattlePercentPush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BattlePercentPush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BattlePercentPush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BattleStartReadyReq. */
        interface IBattleStartReadyReq {
        }

        /** Represents a BattleStartReadyReq. */
        class BattleStartReadyReq implements IBattleStartReadyReq {

            /**
             * Constructs a new BattleStartReadyReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBattleStartReadyReq);

            /**
             * Creates a new BattleStartReadyReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BattleStartReadyReq instance
             */
            public static create(properties?: simplegoactor.client.IBattleStartReadyReq): simplegoactor.client.BattleStartReadyReq;

            /**
             * Encodes the specified BattleStartReadyReq message. Does not implicitly {@link simplegoactor.client.BattleStartReadyReq.verify|verify} messages.
             * @param message BattleStartReadyReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBattleStartReadyReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BattleStartReadyReq message, length delimited. Does not implicitly {@link simplegoactor.client.BattleStartReadyReq.verify|verify} messages.
             * @param message BattleStartReadyReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBattleStartReadyReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BattleStartReadyReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BattleStartReadyReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BattleStartReadyReq;

            /**
             * Decodes a BattleStartReadyReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BattleStartReadyReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BattleStartReadyReq;

            /**
             * Verifies a BattleStartReadyReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BattleStartReadyReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BattleStartReadyReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BattleStartReadyReq;

            /**
             * Creates a plain object from a BattleStartReadyReq message. Also converts values to other types if specified.
             * @param message BattleStartReadyReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BattleStartReadyReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BattleStartReadyReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BattleStartReadyReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BattleStartPush. */
        interface IBattleStartPush {

            /** BattleStartPush startTimeMs */
            startTimeMs?: (number|Long|null);

            /** BattleStartPush randomSeed */
            randomSeed?: (number|null);
        }

        /** Represents a BattleStartPush. */
        class BattleStartPush implements IBattleStartPush {

            /**
             * Constructs a new BattleStartPush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBattleStartPush);

            /** BattleStartPush startTimeMs. */
            public startTimeMs: (number|Long);

            /** BattleStartPush randomSeed. */
            public randomSeed: number;

            /**
             * Creates a new BattleStartPush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BattleStartPush instance
             */
            public static create(properties?: simplegoactor.client.IBattleStartPush): simplegoactor.client.BattleStartPush;

            /**
             * Encodes the specified BattleStartPush message. Does not implicitly {@link simplegoactor.client.BattleStartPush.verify|verify} messages.
             * @param message BattleStartPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBattleStartPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BattleStartPush message, length delimited. Does not implicitly {@link simplegoactor.client.BattleStartPush.verify|verify} messages.
             * @param message BattleStartPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBattleStartPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BattleStartPush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BattleStartPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BattleStartPush;

            /**
             * Decodes a BattleStartPush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BattleStartPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BattleStartPush;

            /**
             * Verifies a BattleStartPush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BattleStartPush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BattleStartPush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BattleStartPush;

            /**
             * Creates a plain object from a BattleStartPush message. Also converts values to other types if specified.
             * @param message BattleStartPush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BattleStartPush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BattleStartPush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BattleStartPush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a FrameHandle. */
        interface IFrameHandle {

            /** FrameHandle playerId */
            playerId?: (number|Long|null);

            /** FrameHandle opt */
            opt?: (number|null);

            /** FrameHandle optValue1 */
            optValue1?: (number|null);

            /** FrameHandle optValue2 */
            optValue2?: (number|null);

            /** FrameHandle optValue3 */
            optValue3?: (number|null);

            /** FrameHandle optValue4 */
            optValue4?: (number|null);
        }

        /** Represents a FrameHandle. */
        class FrameHandle implements IFrameHandle {

            /**
             * Constructs a new FrameHandle.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IFrameHandle);

            /** FrameHandle playerId. */
            public playerId: (number|Long);

            /** FrameHandle opt. */
            public opt: number;

            /** FrameHandle optValue1. */
            public optValue1: number;

            /** FrameHandle optValue2. */
            public optValue2: number;

            /** FrameHandle optValue3. */
            public optValue3: number;

            /** FrameHandle optValue4. */
            public optValue4: number;

            /**
             * Creates a new FrameHandle instance using the specified properties.
             * @param [properties] Properties to set
             * @returns FrameHandle instance
             */
            public static create(properties?: simplegoactor.client.IFrameHandle): simplegoactor.client.FrameHandle;

            /**
             * Encodes the specified FrameHandle message. Does not implicitly {@link simplegoactor.client.FrameHandle.verify|verify} messages.
             * @param message FrameHandle message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IFrameHandle, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified FrameHandle message, length delimited. Does not implicitly {@link simplegoactor.client.FrameHandle.verify|verify} messages.
             * @param message FrameHandle message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IFrameHandle, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a FrameHandle message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns FrameHandle
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.FrameHandle;

            /**
             * Decodes a FrameHandle message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns FrameHandle
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.FrameHandle;

            /**
             * Verifies a FrameHandle message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a FrameHandle message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns FrameHandle
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.FrameHandle;

            /**
             * Creates a plain object from a FrameHandle message. Also converts values to other types if specified.
             * @param message FrameHandle
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.FrameHandle, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this FrameHandle to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for FrameHandle
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a UserFrameHandle. */
        interface IUserFrameHandle {

            /** UserFrameHandle frameHandles */
            frameHandles?: (simplegoactor.client.IFrameHandle[]|null);
        }

        /** Represents a UserFrameHandle. */
        class UserFrameHandle implements IUserFrameHandle {

            /**
             * Constructs a new UserFrameHandle.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IUserFrameHandle);

            /** UserFrameHandle frameHandles. */
            public frameHandles: simplegoactor.client.IFrameHandle[];

            /**
             * Creates a new UserFrameHandle instance using the specified properties.
             * @param [properties] Properties to set
             * @returns UserFrameHandle instance
             */
            public static create(properties?: simplegoactor.client.IUserFrameHandle): simplegoactor.client.UserFrameHandle;

            /**
             * Encodes the specified UserFrameHandle message. Does not implicitly {@link simplegoactor.client.UserFrameHandle.verify|verify} messages.
             * @param message UserFrameHandle message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IUserFrameHandle, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified UserFrameHandle message, length delimited. Does not implicitly {@link simplegoactor.client.UserFrameHandle.verify|verify} messages.
             * @param message UserFrameHandle message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IUserFrameHandle, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a UserFrameHandle message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns UserFrameHandle
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.UserFrameHandle;

            /**
             * Decodes a UserFrameHandle message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns UserFrameHandle
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.UserFrameHandle;

            /**
             * Verifies a UserFrameHandle message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a UserFrameHandle message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns UserFrameHandle
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.UserFrameHandle;

            /**
             * Creates a plain object from a UserFrameHandle message. Also converts values to other types if specified.
             * @param message UserFrameHandle
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.UserFrameHandle, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this UserFrameHandle to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for UserFrameHandle
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a FrameBucket. */
        interface IFrameBucket {

            /** FrameBucket frame */
            frame?: (number|null);

            /** FrameBucket userFrameMap */
            userFrameMap?: ({ [k: string]: simplegoactor.client.IUserFrameHandle }|null);
        }

        /** Represents a FrameBucket. */
        class FrameBucket implements IFrameBucket {

            /**
             * Constructs a new FrameBucket.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IFrameBucket);

            /** FrameBucket frame. */
            public frame: number;

            /** FrameBucket userFrameMap. */
            public userFrameMap: { [k: string]: simplegoactor.client.IUserFrameHandle };

            /**
             * Creates a new FrameBucket instance using the specified properties.
             * @param [properties] Properties to set
             * @returns FrameBucket instance
             */
            public static create(properties?: simplegoactor.client.IFrameBucket): simplegoactor.client.FrameBucket;

            /**
             * Encodes the specified FrameBucket message. Does not implicitly {@link simplegoactor.client.FrameBucket.verify|verify} messages.
             * @param message FrameBucket message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IFrameBucket, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified FrameBucket message, length delimited. Does not implicitly {@link simplegoactor.client.FrameBucket.verify|verify} messages.
             * @param message FrameBucket message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IFrameBucket, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a FrameBucket message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns FrameBucket
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.FrameBucket;

            /**
             * Decodes a FrameBucket message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns FrameBucket
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.FrameBucket;

            /**
             * Verifies a FrameBucket message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a FrameBucket message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns FrameBucket
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.FrameBucket;

            /**
             * Creates a plain object from a FrameBucket message. Also converts values to other types if specified.
             * @param message FrameBucket
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.FrameBucket, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this FrameBucket to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for FrameBucket
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BattleFrameInputReq. */
        interface IBattleFrameInputReq {

            /** BattleFrameInputReq frameHandle */
            frameHandle?: (simplegoactor.client.IFrameHandle|null);
        }

        /** Represents a BattleFrameInputReq. */
        class BattleFrameInputReq implements IBattleFrameInputReq {

            /**
             * Constructs a new BattleFrameInputReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBattleFrameInputReq);

            /** BattleFrameInputReq frameHandle. */
            public frameHandle?: (simplegoactor.client.IFrameHandle|null);

            /**
             * Creates a new BattleFrameInputReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BattleFrameInputReq instance
             */
            public static create(properties?: simplegoactor.client.IBattleFrameInputReq): simplegoactor.client.BattleFrameInputReq;

            /**
             * Encodes the specified BattleFrameInputReq message. Does not implicitly {@link simplegoactor.client.BattleFrameInputReq.verify|verify} messages.
             * @param message BattleFrameInputReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBattleFrameInputReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BattleFrameInputReq message, length delimited. Does not implicitly {@link simplegoactor.client.BattleFrameInputReq.verify|verify} messages.
             * @param message BattleFrameInputReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBattleFrameInputReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BattleFrameInputReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BattleFrameInputReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BattleFrameInputReq;

            /**
             * Decodes a BattleFrameInputReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BattleFrameInputReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BattleFrameInputReq;

            /**
             * Verifies a BattleFrameInputReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BattleFrameInputReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BattleFrameInputReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BattleFrameInputReq;

            /**
             * Creates a plain object from a BattleFrameInputReq message. Also converts values to other types if specified.
             * @param message BattleFrameInputReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BattleFrameInputReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BattleFrameInputReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BattleFrameInputReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BattleFramePush. */
        interface IBattleFramePush {

            /** BattleFramePush frame */
            frame?: (number|null);

            /** BattleFramePush userFrameMap */
            userFrameMap?: ({ [k: string]: simplegoactor.client.IUserFrameHandle }|null);
        }

        /** Represents a BattleFramePush. */
        class BattleFramePush implements IBattleFramePush {

            /**
             * Constructs a new BattleFramePush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBattleFramePush);

            /** BattleFramePush frame. */
            public frame: number;

            /** BattleFramePush userFrameMap. */
            public userFrameMap: { [k: string]: simplegoactor.client.IUserFrameHandle };

            /**
             * Creates a new BattleFramePush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BattleFramePush instance
             */
            public static create(properties?: simplegoactor.client.IBattleFramePush): simplegoactor.client.BattleFramePush;

            /**
             * Encodes the specified BattleFramePush message. Does not implicitly {@link simplegoactor.client.BattleFramePush.verify|verify} messages.
             * @param message BattleFramePush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBattleFramePush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BattleFramePush message, length delimited. Does not implicitly {@link simplegoactor.client.BattleFramePush.verify|verify} messages.
             * @param message BattleFramePush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBattleFramePush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BattleFramePush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BattleFramePush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BattleFramePush;

            /**
             * Decodes a BattleFramePush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BattleFramePush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BattleFramePush;

            /**
             * Verifies a BattleFramePush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BattleFramePush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BattleFramePush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BattleFramePush;

            /**
             * Creates a plain object from a BattleFramePush message. Also converts values to other types if specified.
             * @param message BattleFramePush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BattleFramePush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BattleFramePush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BattleFramePush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BattleRepairFrameReq. */
        interface IBattleRepairFrameReq {

            /** BattleRepairFrameReq startFrame */
            startFrame?: (number|null);

            /** BattleRepairFrameReq endFrame */
            endFrame?: (number|null);
        }

        /** Represents a BattleRepairFrameReq. */
        class BattleRepairFrameReq implements IBattleRepairFrameReq {

            /**
             * Constructs a new BattleRepairFrameReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBattleRepairFrameReq);

            /** BattleRepairFrameReq startFrame. */
            public startFrame: number;

            /** BattleRepairFrameReq endFrame. */
            public endFrame: number;

            /**
             * Creates a new BattleRepairFrameReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BattleRepairFrameReq instance
             */
            public static create(properties?: simplegoactor.client.IBattleRepairFrameReq): simplegoactor.client.BattleRepairFrameReq;

            /**
             * Encodes the specified BattleRepairFrameReq message. Does not implicitly {@link simplegoactor.client.BattleRepairFrameReq.verify|verify} messages.
             * @param message BattleRepairFrameReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBattleRepairFrameReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BattleRepairFrameReq message, length delimited. Does not implicitly {@link simplegoactor.client.BattleRepairFrameReq.verify|verify} messages.
             * @param message BattleRepairFrameReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBattleRepairFrameReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BattleRepairFrameReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BattleRepairFrameReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BattleRepairFrameReq;

            /**
             * Decodes a BattleRepairFrameReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BattleRepairFrameReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BattleRepairFrameReq;

            /**
             * Verifies a BattleRepairFrameReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BattleRepairFrameReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BattleRepairFrameReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BattleRepairFrameReq;

            /**
             * Creates a plain object from a BattleRepairFrameReq message. Also converts values to other types if specified.
             * @param message BattleRepairFrameReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BattleRepairFrameReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BattleRepairFrameReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BattleRepairFrameReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BattleRepairFramePush. */
        interface IBattleRepairFramePush {

            /** BattleRepairFramePush frames */
            frames?: (simplegoactor.client.IFrameBucket[]|null);

            /** BattleRepairFramePush isFinished */
            isFinished?: (boolean|null);
        }

        /** Represents a BattleRepairFramePush. */
        class BattleRepairFramePush implements IBattleRepairFramePush {

            /**
             * Constructs a new BattleRepairFramePush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBattleRepairFramePush);

            /** BattleRepairFramePush frames. */
            public frames: simplegoactor.client.IFrameBucket[];

            /** BattleRepairFramePush isFinished. */
            public isFinished: boolean;

            /**
             * Creates a new BattleRepairFramePush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BattleRepairFramePush instance
             */
            public static create(properties?: simplegoactor.client.IBattleRepairFramePush): simplegoactor.client.BattleRepairFramePush;

            /**
             * Encodes the specified BattleRepairFramePush message. Does not implicitly {@link simplegoactor.client.BattleRepairFramePush.verify|verify} messages.
             * @param message BattleRepairFramePush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBattleRepairFramePush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BattleRepairFramePush message, length delimited. Does not implicitly {@link simplegoactor.client.BattleRepairFramePush.verify|verify} messages.
             * @param message BattleRepairFramePush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBattleRepairFramePush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BattleRepairFramePush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BattleRepairFramePush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BattleRepairFramePush;

            /**
             * Decodes a BattleRepairFramePush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BattleRepairFramePush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BattleRepairFramePush;

            /**
             * Verifies a BattleRepairFramePush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BattleRepairFramePush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BattleRepairFramePush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BattleRepairFramePush;

            /**
             * Creates a plain object from a BattleRepairFramePush message. Also converts values to other types if specified.
             * @param message BattleRepairFramePush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BattleRepairFramePush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BattleRepairFramePush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BattleRepairFramePush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BattleUploadScoreReq. */
        interface IBattleUploadScoreReq {

            /** BattleUploadScoreReq scoreText */
            scoreText?: (string|null);
        }

        /** Represents a BattleUploadScoreReq. */
        class BattleUploadScoreReq implements IBattleUploadScoreReq {

            /**
             * Constructs a new BattleUploadScoreReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBattleUploadScoreReq);

            /** BattleUploadScoreReq scoreText. */
            public scoreText: string;

            /**
             * Creates a new BattleUploadScoreReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BattleUploadScoreReq instance
             */
            public static create(properties?: simplegoactor.client.IBattleUploadScoreReq): simplegoactor.client.BattleUploadScoreReq;

            /**
             * Encodes the specified BattleUploadScoreReq message. Does not implicitly {@link simplegoactor.client.BattleUploadScoreReq.verify|verify} messages.
             * @param message BattleUploadScoreReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBattleUploadScoreReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BattleUploadScoreReq message, length delimited. Does not implicitly {@link simplegoactor.client.BattleUploadScoreReq.verify|verify} messages.
             * @param message BattleUploadScoreReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBattleUploadScoreReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BattleUploadScoreReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BattleUploadScoreReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BattleUploadScoreReq;

            /**
             * Decodes a BattleUploadScoreReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BattleUploadScoreReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BattleUploadScoreReq;

            /**
             * Verifies a BattleUploadScoreReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BattleUploadScoreReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BattleUploadScoreReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BattleUploadScoreReq;

            /**
             * Creates a plain object from a BattleUploadScoreReq message. Also converts values to other types if specified.
             * @param message BattleUploadScoreReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BattleUploadScoreReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BattleUploadScoreReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BattleUploadScoreReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BattleTeamInfoReq. */
        interface IBattleTeamInfoReq {
        }

        /** Represents a BattleTeamInfoReq. */
        class BattleTeamInfoReq implements IBattleTeamInfoReq {

            /**
             * Constructs a new BattleTeamInfoReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBattleTeamInfoReq);

            /**
             * Creates a new BattleTeamInfoReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BattleTeamInfoReq instance
             */
            public static create(properties?: simplegoactor.client.IBattleTeamInfoReq): simplegoactor.client.BattleTeamInfoReq;

            /**
             * Encodes the specified BattleTeamInfoReq message. Does not implicitly {@link simplegoactor.client.BattleTeamInfoReq.verify|verify} messages.
             * @param message BattleTeamInfoReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBattleTeamInfoReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BattleTeamInfoReq message, length delimited. Does not implicitly {@link simplegoactor.client.BattleTeamInfoReq.verify|verify} messages.
             * @param message BattleTeamInfoReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBattleTeamInfoReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BattleTeamInfoReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BattleTeamInfoReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BattleTeamInfoReq;

            /**
             * Decodes a BattleTeamInfoReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BattleTeamInfoReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BattleTeamInfoReq;

            /**
             * Verifies a BattleTeamInfoReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BattleTeamInfoReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BattleTeamInfoReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BattleTeamInfoReq;

            /**
             * Creates a plain object from a BattleTeamInfoReq message. Also converts values to other types if specified.
             * @param message BattleTeamInfoReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BattleTeamInfoReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BattleTeamInfoReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BattleTeamInfoReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BattleTeamInfoResp. */
        interface IBattleTeamInfoResp {

            /** BattleTeamInfoResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** BattleTeamInfoResp teamInfos */
            teamInfos?: (simplegoactor.client.ITeamBarrageInfo[]|null);
        }

        /** Represents a BattleTeamInfoResp. */
        class BattleTeamInfoResp implements IBattleTeamInfoResp {

            /**
             * Constructs a new BattleTeamInfoResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBattleTeamInfoResp);

            /** BattleTeamInfoResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** BattleTeamInfoResp teamInfos. */
            public teamInfos: simplegoactor.client.ITeamBarrageInfo[];

            /**
             * Creates a new BattleTeamInfoResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BattleTeamInfoResp instance
             */
            public static create(properties?: simplegoactor.client.IBattleTeamInfoResp): simplegoactor.client.BattleTeamInfoResp;

            /**
             * Encodes the specified BattleTeamInfoResp message. Does not implicitly {@link simplegoactor.client.BattleTeamInfoResp.verify|verify} messages.
             * @param message BattleTeamInfoResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBattleTeamInfoResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BattleTeamInfoResp message, length delimited. Does not implicitly {@link simplegoactor.client.BattleTeamInfoResp.verify|verify} messages.
             * @param message BattleTeamInfoResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBattleTeamInfoResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BattleTeamInfoResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BattleTeamInfoResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BattleTeamInfoResp;

            /**
             * Decodes a BattleTeamInfoResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BattleTeamInfoResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BattleTeamInfoResp;

            /**
             * Verifies a BattleTeamInfoResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BattleTeamInfoResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BattleTeamInfoResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BattleTeamInfoResp;

            /**
             * Creates a plain object from a BattleTeamInfoResp message. Also converts values to other types if specified.
             * @param message BattleTeamInfoResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BattleTeamInfoResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BattleTeamInfoResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BattleTeamInfoResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BattleGameOverReq. */
        interface IBattleGameOverReq {

            /** BattleGameOverReq summaryData */
            summaryData?: (string|null);

            /** BattleGameOverReq otherData */
            otherData?: (string|null);
        }

        /** Represents a BattleGameOverReq. */
        class BattleGameOverReq implements IBattleGameOverReq {

            /**
             * Constructs a new BattleGameOverReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBattleGameOverReq);

            /** BattleGameOverReq summaryData. */
            public summaryData: string;

            /** BattleGameOverReq otherData. */
            public otherData: string;

            /**
             * Creates a new BattleGameOverReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BattleGameOverReq instance
             */
            public static create(properties?: simplegoactor.client.IBattleGameOverReq): simplegoactor.client.BattleGameOverReq;

            /**
             * Encodes the specified BattleGameOverReq message. Does not implicitly {@link simplegoactor.client.BattleGameOverReq.verify|verify} messages.
             * @param message BattleGameOverReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBattleGameOverReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BattleGameOverReq message, length delimited. Does not implicitly {@link simplegoactor.client.BattleGameOverReq.verify|verify} messages.
             * @param message BattleGameOverReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBattleGameOverReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BattleGameOverReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BattleGameOverReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BattleGameOverReq;

            /**
             * Decodes a BattleGameOverReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BattleGameOverReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BattleGameOverReq;

            /**
             * Verifies a BattleGameOverReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BattleGameOverReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BattleGameOverReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BattleGameOverReq;

            /**
             * Creates a plain object from a BattleGameOverReq message. Also converts values to other types if specified.
             * @param message BattleGameOverReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BattleGameOverReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BattleGameOverReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BattleGameOverReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BattleGameOverResp. */
        interface IBattleGameOverResp {

            /** BattleGameOverResp code */
            code?: (simplegoactor.client.ErrorCode|null);
        }

        /** Represents a BattleGameOverResp. */
        class BattleGameOverResp implements IBattleGameOverResp {

            /**
             * Constructs a new BattleGameOverResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBattleGameOverResp);

            /** BattleGameOverResp code. */
            public code: simplegoactor.client.ErrorCode;

            /**
             * Creates a new BattleGameOverResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BattleGameOverResp instance
             */
            public static create(properties?: simplegoactor.client.IBattleGameOverResp): simplegoactor.client.BattleGameOverResp;

            /**
             * Encodes the specified BattleGameOverResp message. Does not implicitly {@link simplegoactor.client.BattleGameOverResp.verify|verify} messages.
             * @param message BattleGameOverResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBattleGameOverResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BattleGameOverResp message, length delimited. Does not implicitly {@link simplegoactor.client.BattleGameOverResp.verify|verify} messages.
             * @param message BattleGameOverResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBattleGameOverResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BattleGameOverResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BattleGameOverResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BattleGameOverResp;

            /**
             * Decodes a BattleGameOverResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BattleGameOverResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BattleGameOverResp;

            /**
             * Verifies a BattleGameOverResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BattleGameOverResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BattleGameOverResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BattleGameOverResp;

            /**
             * Creates a plain object from a BattleGameOverResp message. Also converts values to other types if specified.
             * @param message BattleGameOverResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BattleGameOverResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BattleGameOverResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BattleGameOverResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a BattleSettlePush. */
        interface IBattleSettlePush {

            /** BattleSettlePush battleId */
            battleId?: (number|Long|null);

            /** BattleSettlePush isTimeoutOver */
            isTimeoutOver?: (boolean|null);

            /** BattleSettlePush isVictory */
            isVictory?: (boolean|null);

            /** BattleSettlePush rewardCoin */
            rewardCoin?: (number|Long|null);

            /** BattleSettlePush rewardExp */
            rewardExp?: (number|null);

            /** BattleSettlePush rewardItems */
            rewardItems?: (simplegoactor.client.IBagItem[]|null);

            /** BattleSettlePush summaryData */
            summaryData?: (string|null);

            /** BattleSettlePush otherData */
            otherData?: (string|null);
        }

        /** Represents a BattleSettlePush. */
        class BattleSettlePush implements IBattleSettlePush {

            /**
             * Constructs a new BattleSettlePush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IBattleSettlePush);

            /** BattleSettlePush battleId. */
            public battleId: (number|Long);

            /** BattleSettlePush isTimeoutOver. */
            public isTimeoutOver: boolean;

            /** BattleSettlePush isVictory. */
            public isVictory: boolean;

            /** BattleSettlePush rewardCoin. */
            public rewardCoin: (number|Long);

            /** BattleSettlePush rewardExp. */
            public rewardExp: number;

            /** BattleSettlePush rewardItems. */
            public rewardItems: simplegoactor.client.IBagItem[];

            /** BattleSettlePush summaryData. */
            public summaryData: string;

            /** BattleSettlePush otherData. */
            public otherData: string;

            /**
             * Creates a new BattleSettlePush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns BattleSettlePush instance
             */
            public static create(properties?: simplegoactor.client.IBattleSettlePush): simplegoactor.client.BattleSettlePush;

            /**
             * Encodes the specified BattleSettlePush message. Does not implicitly {@link simplegoactor.client.BattleSettlePush.verify|verify} messages.
             * @param message BattleSettlePush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IBattleSettlePush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified BattleSettlePush message, length delimited. Does not implicitly {@link simplegoactor.client.BattleSettlePush.verify|verify} messages.
             * @param message BattleSettlePush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IBattleSettlePush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a BattleSettlePush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns BattleSettlePush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.BattleSettlePush;

            /**
             * Decodes a BattleSettlePush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns BattleSettlePush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.BattleSettlePush;

            /**
             * Verifies a BattleSettlePush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a BattleSettlePush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns BattleSettlePush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.BattleSettlePush;

            /**
             * Creates a plain object from a BattleSettlePush message. Also converts values to other types if specified.
             * @param message BattleSettlePush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.BattleSettlePush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this BattleSettlePush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for BattleSettlePush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a LiveEnterReq. */
        interface ILiveEnterReq {

            /** LiveEnterReq targetPlayerId */
            targetPlayerId?: (number|Long|null);
        }

        /** Represents a LiveEnterReq. */
        class LiveEnterReq implements ILiveEnterReq {

            /**
             * Constructs a new LiveEnterReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.ILiveEnterReq);

            /** LiveEnterReq targetPlayerId. */
            public targetPlayerId: (number|Long);

            /**
             * Creates a new LiveEnterReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns LiveEnterReq instance
             */
            public static create(properties?: simplegoactor.client.ILiveEnterReq): simplegoactor.client.LiveEnterReq;

            /**
             * Encodes the specified LiveEnterReq message. Does not implicitly {@link simplegoactor.client.LiveEnterReq.verify|verify} messages.
             * @param message LiveEnterReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.ILiveEnterReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified LiveEnterReq message, length delimited. Does not implicitly {@link simplegoactor.client.LiveEnterReq.verify|verify} messages.
             * @param message LiveEnterReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.ILiveEnterReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a LiveEnterReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns LiveEnterReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.LiveEnterReq;

            /**
             * Decodes a LiveEnterReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns LiveEnterReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.LiveEnterReq;

            /**
             * Verifies a LiveEnterReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a LiveEnterReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns LiveEnterReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.LiveEnterReq;

            /**
             * Creates a plain object from a LiveEnterReq message. Also converts values to other types if specified.
             * @param message LiveEnterReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.LiveEnterReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this LiveEnterReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for LiveEnterReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a LiveEnterResp. */
        interface ILiveEnterResp {

            /** LiveEnterResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** LiveEnterResp room */
            room?: (simplegoactor.client.IRoomInfo|null);

            /** LiveEnterResp hostPlayerId */
            hostPlayerId?: (number|Long|null);
        }

        /** Represents a LiveEnterResp. */
        class LiveEnterResp implements ILiveEnterResp {

            /**
             * Constructs a new LiveEnterResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.ILiveEnterResp);

            /** LiveEnterResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** LiveEnterResp room. */
            public room?: (simplegoactor.client.IRoomInfo|null);

            /** LiveEnterResp hostPlayerId. */
            public hostPlayerId: (number|Long);

            /**
             * Creates a new LiveEnterResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns LiveEnterResp instance
             */
            public static create(properties?: simplegoactor.client.ILiveEnterResp): simplegoactor.client.LiveEnterResp;

            /**
             * Encodes the specified LiveEnterResp message. Does not implicitly {@link simplegoactor.client.LiveEnterResp.verify|verify} messages.
             * @param message LiveEnterResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.ILiveEnterResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified LiveEnterResp message, length delimited. Does not implicitly {@link simplegoactor.client.LiveEnterResp.verify|verify} messages.
             * @param message LiveEnterResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.ILiveEnterResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a LiveEnterResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns LiveEnterResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.LiveEnterResp;

            /**
             * Decodes a LiveEnterResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns LiveEnterResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.LiveEnterResp;

            /**
             * Verifies a LiveEnterResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a LiveEnterResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns LiveEnterResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.LiveEnterResp;

            /**
             * Creates a plain object from a LiveEnterResp message. Also converts values to other types if specified.
             * @param message LiveEnterResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.LiveEnterResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this LiveEnterResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for LiveEnterResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a LiveLeaveReq. */
        interface ILiveLeaveReq {
        }

        /** Represents a LiveLeaveReq. */
        class LiveLeaveReq implements ILiveLeaveReq {

            /**
             * Constructs a new LiveLeaveReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.ILiveLeaveReq);

            /**
             * Creates a new LiveLeaveReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns LiveLeaveReq instance
             */
            public static create(properties?: simplegoactor.client.ILiveLeaveReq): simplegoactor.client.LiveLeaveReq;

            /**
             * Encodes the specified LiveLeaveReq message. Does not implicitly {@link simplegoactor.client.LiveLeaveReq.verify|verify} messages.
             * @param message LiveLeaveReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.ILiveLeaveReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified LiveLeaveReq message, length delimited. Does not implicitly {@link simplegoactor.client.LiveLeaveReq.verify|verify} messages.
             * @param message LiveLeaveReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.ILiveLeaveReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a LiveLeaveReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns LiveLeaveReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.LiveLeaveReq;

            /**
             * Decodes a LiveLeaveReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns LiveLeaveReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.LiveLeaveReq;

            /**
             * Verifies a LiveLeaveReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a LiveLeaveReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns LiveLeaveReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.LiveLeaveReq;

            /**
             * Creates a plain object from a LiveLeaveReq message. Also converts values to other types if specified.
             * @param message LiveLeaveReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.LiveLeaveReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this LiveLeaveReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for LiveLeaveReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a LiveLeaveResp. */
        interface ILiveLeaveResp {

            /** LiveLeaveResp code */
            code?: (simplegoactor.client.ErrorCode|null);
        }

        /** Represents a LiveLeaveResp. */
        class LiveLeaveResp implements ILiveLeaveResp {

            /**
             * Constructs a new LiveLeaveResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.ILiveLeaveResp);

            /** LiveLeaveResp code. */
            public code: simplegoactor.client.ErrorCode;

            /**
             * Creates a new LiveLeaveResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns LiveLeaveResp instance
             */
            public static create(properties?: simplegoactor.client.ILiveLeaveResp): simplegoactor.client.LiveLeaveResp;

            /**
             * Encodes the specified LiveLeaveResp message. Does not implicitly {@link simplegoactor.client.LiveLeaveResp.verify|verify} messages.
             * @param message LiveLeaveResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.ILiveLeaveResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified LiveLeaveResp message, length delimited. Does not implicitly {@link simplegoactor.client.LiveLeaveResp.verify|verify} messages.
             * @param message LiveLeaveResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.ILiveLeaveResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a LiveLeaveResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns LiveLeaveResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.LiveLeaveResp;

            /**
             * Decodes a LiveLeaveResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns LiveLeaveResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.LiveLeaveResp;

            /**
             * Verifies a LiveLeaveResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a LiveLeaveResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns LiveLeaveResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.LiveLeaveResp;

            /**
             * Creates a plain object from a LiveLeaveResp message. Also converts values to other types if specified.
             * @param message LiveLeaveResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.LiveLeaveResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this LiveLeaveResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for LiveLeaveResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a LiveFramePush. */
        interface ILiveFramePush {

            /** LiveFramePush frames */
            frames?: (simplegoactor.client.IFrameBucket[]|null);
        }

        /** Represents a LiveFramePush. */
        class LiveFramePush implements ILiveFramePush {

            /**
             * Constructs a new LiveFramePush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.ILiveFramePush);

            /** LiveFramePush frames. */
            public frames: simplegoactor.client.IFrameBucket[];

            /**
             * Creates a new LiveFramePush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns LiveFramePush instance
             */
            public static create(properties?: simplegoactor.client.ILiveFramePush): simplegoactor.client.LiveFramePush;

            /**
             * Encodes the specified LiveFramePush message. Does not implicitly {@link simplegoactor.client.LiveFramePush.verify|verify} messages.
             * @param message LiveFramePush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.ILiveFramePush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified LiveFramePush message, length delimited. Does not implicitly {@link simplegoactor.client.LiveFramePush.verify|verify} messages.
             * @param message LiveFramePush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.ILiveFramePush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a LiveFramePush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns LiveFramePush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.LiveFramePush;

            /**
             * Decodes a LiveFramePush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns LiveFramePush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.LiveFramePush;

            /**
             * Verifies a LiveFramePush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a LiveFramePush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns LiveFramePush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.LiveFramePush;

            /**
             * Creates a plain object from a LiveFramePush message. Also converts values to other types if specified.
             * @param message LiveFramePush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.LiveFramePush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this LiveFramePush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for LiveFramePush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a LiveViewerCountPush. */
        interface ILiveViewerCountPush {

            /** LiveViewerCountPush liveFansCount */
            liveFansCount?: (number|null);
        }

        /** Represents a LiveViewerCountPush. */
        class LiveViewerCountPush implements ILiveViewerCountPush {

            /**
             * Constructs a new LiveViewerCountPush.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.ILiveViewerCountPush);

            /** LiveViewerCountPush liveFansCount. */
            public liveFansCount: number;

            /**
             * Creates a new LiveViewerCountPush instance using the specified properties.
             * @param [properties] Properties to set
             * @returns LiveViewerCountPush instance
             */
            public static create(properties?: simplegoactor.client.ILiveViewerCountPush): simplegoactor.client.LiveViewerCountPush;

            /**
             * Encodes the specified LiveViewerCountPush message. Does not implicitly {@link simplegoactor.client.LiveViewerCountPush.verify|verify} messages.
             * @param message LiveViewerCountPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.ILiveViewerCountPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified LiveViewerCountPush message, length delimited. Does not implicitly {@link simplegoactor.client.LiveViewerCountPush.verify|verify} messages.
             * @param message LiveViewerCountPush message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.ILiveViewerCountPush, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a LiveViewerCountPush message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns LiveViewerCountPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.LiveViewerCountPush;

            /**
             * Decodes a LiveViewerCountPush message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns LiveViewerCountPush
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.LiveViewerCountPush;

            /**
             * Verifies a LiveViewerCountPush message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a LiveViewerCountPush message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns LiveViewerCountPush
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.LiveViewerCountPush;

            /**
             * Creates a plain object from a LiveViewerCountPush message. Also converts values to other types if specified.
             * @param message LiveViewerCountPush
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.LiveViewerCountPush, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this LiveViewerCountPush to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for LiveViewerCountPush
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a PlayerLoadPercent. */
        interface IPlayerLoadPercent {

            /** PlayerLoadPercent playerId */
            playerId?: (number|Long|null);

            /** PlayerLoadPercent percent */
            percent?: (number|null);
        }

        /** Represents a PlayerLoadPercent. */
        class PlayerLoadPercent implements IPlayerLoadPercent {

            /**
             * Constructs a new PlayerLoadPercent.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IPlayerLoadPercent);

            /** PlayerLoadPercent playerId. */
            public playerId: (number|Long);

            /** PlayerLoadPercent percent. */
            public percent: number;

            /**
             * Creates a new PlayerLoadPercent instance using the specified properties.
             * @param [properties] Properties to set
             * @returns PlayerLoadPercent instance
             */
            public static create(properties?: simplegoactor.client.IPlayerLoadPercent): simplegoactor.client.PlayerLoadPercent;

            /**
             * Encodes the specified PlayerLoadPercent message. Does not implicitly {@link simplegoactor.client.PlayerLoadPercent.verify|verify} messages.
             * @param message PlayerLoadPercent message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IPlayerLoadPercent, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified PlayerLoadPercent message, length delimited. Does not implicitly {@link simplegoactor.client.PlayerLoadPercent.verify|verify} messages.
             * @param message PlayerLoadPercent message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IPlayerLoadPercent, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a PlayerLoadPercent message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns PlayerLoadPercent
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.PlayerLoadPercent;

            /**
             * Decodes a PlayerLoadPercent message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns PlayerLoadPercent
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.PlayerLoadPercent;

            /**
             * Verifies a PlayerLoadPercent message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a PlayerLoadPercent message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns PlayerLoadPercent
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.PlayerLoadPercent;

            /**
             * Creates a plain object from a PlayerLoadPercent message. Also converts values to other types if specified.
             * @param message PlayerLoadPercent
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.PlayerLoadPercent, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this PlayerLoadPercent to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for PlayerLoadPercent
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a TeamBarrageInfo. */
        interface ITeamBarrageInfo {

            /** TeamBarrageInfo playerId */
            playerId?: (number|Long|null);

            /** TeamBarrageInfo barrageCount */
            barrageCount?: (number|null);
        }

        /** Represents a TeamBarrageInfo. */
        class TeamBarrageInfo implements ITeamBarrageInfo {

            /**
             * Constructs a new TeamBarrageInfo.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.ITeamBarrageInfo);

            /** TeamBarrageInfo playerId. */
            public playerId: (number|Long);

            /** TeamBarrageInfo barrageCount. */
            public barrageCount: number;

            /**
             * Creates a new TeamBarrageInfo instance using the specified properties.
             * @param [properties] Properties to set
             * @returns TeamBarrageInfo instance
             */
            public static create(properties?: simplegoactor.client.ITeamBarrageInfo): simplegoactor.client.TeamBarrageInfo;

            /**
             * Encodes the specified TeamBarrageInfo message. Does not implicitly {@link simplegoactor.client.TeamBarrageInfo.verify|verify} messages.
             * @param message TeamBarrageInfo message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.ITeamBarrageInfo, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified TeamBarrageInfo message, length delimited. Does not implicitly {@link simplegoactor.client.TeamBarrageInfo.verify|verify} messages.
             * @param message TeamBarrageInfo message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.ITeamBarrageInfo, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a TeamBarrageInfo message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns TeamBarrageInfo
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.TeamBarrageInfo;

            /**
             * Decodes a TeamBarrageInfo message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns TeamBarrageInfo
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.TeamBarrageInfo;

            /**
             * Verifies a TeamBarrageInfo message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a TeamBarrageInfo message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns TeamBarrageInfo
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.TeamBarrageInfo;

            /**
             * Creates a plain object from a TeamBarrageInfo message. Also converts values to other types if specified.
             * @param message TeamBarrageInfo
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.TeamBarrageInfo, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this TeamBarrageInfo to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for TeamBarrageInfo
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a FreeCoinReq. */
        interface IFreeCoinReq {

            /** FreeCoinReq slotIndex */
            slotIndex?: (number|null);
        }

        /** Represents a FreeCoinReq. */
        class FreeCoinReq implements IFreeCoinReq {

            /**
             * Constructs a new FreeCoinReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IFreeCoinReq);

            /** FreeCoinReq slotIndex. */
            public slotIndex: number;

            /**
             * Creates a new FreeCoinReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns FreeCoinReq instance
             */
            public static create(properties?: simplegoactor.client.IFreeCoinReq): simplegoactor.client.FreeCoinReq;

            /**
             * Encodes the specified FreeCoinReq message. Does not implicitly {@link simplegoactor.client.FreeCoinReq.verify|verify} messages.
             * @param message FreeCoinReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IFreeCoinReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified FreeCoinReq message, length delimited. Does not implicitly {@link simplegoactor.client.FreeCoinReq.verify|verify} messages.
             * @param message FreeCoinReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IFreeCoinReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a FreeCoinReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns FreeCoinReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.FreeCoinReq;

            /**
             * Decodes a FreeCoinReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns FreeCoinReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.FreeCoinReq;

            /**
             * Verifies a FreeCoinReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a FreeCoinReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns FreeCoinReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.FreeCoinReq;

            /**
             * Creates a plain object from a FreeCoinReq message. Also converts values to other types if specified.
             * @param message FreeCoinReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.FreeCoinReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this FreeCoinReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for FreeCoinReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a FreeCoinResp. */
        interface IFreeCoinResp {

            /** FreeCoinResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** FreeCoinResp slotIndex */
            slotIndex?: (number|null);

            /** FreeCoinResp rewardCoin */
            rewardCoin?: (number|Long|null);

            /** FreeCoinResp rewardFreeCoinList */
            rewardFreeCoinList?: (number[]|null);
        }

        /** Represents a FreeCoinResp. */
        class FreeCoinResp implements IFreeCoinResp {

            /**
             * Constructs a new FreeCoinResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IFreeCoinResp);

            /** FreeCoinResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** FreeCoinResp slotIndex. */
            public slotIndex: number;

            /** FreeCoinResp rewardCoin. */
            public rewardCoin: (number|Long);

            /** FreeCoinResp rewardFreeCoinList. */
            public rewardFreeCoinList: number[];

            /**
             * Creates a new FreeCoinResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns FreeCoinResp instance
             */
            public static create(properties?: simplegoactor.client.IFreeCoinResp): simplegoactor.client.FreeCoinResp;

            /**
             * Encodes the specified FreeCoinResp message. Does not implicitly {@link simplegoactor.client.FreeCoinResp.verify|verify} messages.
             * @param message FreeCoinResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IFreeCoinResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified FreeCoinResp message, length delimited. Does not implicitly {@link simplegoactor.client.FreeCoinResp.verify|verify} messages.
             * @param message FreeCoinResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IFreeCoinResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a FreeCoinResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns FreeCoinResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.FreeCoinResp;

            /**
             * Decodes a FreeCoinResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns FreeCoinResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.FreeCoinResp;

            /**
             * Verifies a FreeCoinResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a FreeCoinResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns FreeCoinResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.FreeCoinResp;

            /**
             * Creates a plain object from a FreeCoinResp message. Also converts values to other types if specified.
             * @param message FreeCoinResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.FreeCoinResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this FreeCoinResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for FreeCoinResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a SignInReq. */
        interface ISignInReq {

            /** SignInReq day */
            day?: (number|null);

            /** SignInReq isDouble */
            isDouble?: (boolean|null);
        }

        /** Represents a SignInReq. */
        class SignInReq implements ISignInReq {

            /**
             * Constructs a new SignInReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.ISignInReq);

            /** SignInReq day. */
            public day: number;

            /** SignInReq isDouble. */
            public isDouble: boolean;

            /**
             * Creates a new SignInReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns SignInReq instance
             */
            public static create(properties?: simplegoactor.client.ISignInReq): simplegoactor.client.SignInReq;

            /**
             * Encodes the specified SignInReq message. Does not implicitly {@link simplegoactor.client.SignInReq.verify|verify} messages.
             * @param message SignInReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.ISignInReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified SignInReq message, length delimited. Does not implicitly {@link simplegoactor.client.SignInReq.verify|verify} messages.
             * @param message SignInReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.ISignInReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a SignInReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns SignInReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.SignInReq;

            /**
             * Decodes a SignInReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns SignInReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.SignInReq;

            /**
             * Verifies a SignInReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a SignInReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns SignInReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.SignInReq;

            /**
             * Creates a plain object from a SignInReq message. Also converts values to other types if specified.
             * @param message SignInReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.SignInReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this SignInReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for SignInReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a SignInResp. */
        interface ISignInResp {

            /** SignInResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** SignInResp signInDays */
            signInDays?: (number[]|null);

            /** SignInResp isDouble */
            isDouble?: (boolean|null);
        }

        /** Represents a SignInResp. */
        class SignInResp implements ISignInResp {

            /**
             * Constructs a new SignInResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.ISignInResp);

            /** SignInResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** SignInResp signInDays. */
            public signInDays: number[];

            /** SignInResp isDouble. */
            public isDouble: boolean;

            /**
             * Creates a new SignInResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns SignInResp instance
             */
            public static create(properties?: simplegoactor.client.ISignInResp): simplegoactor.client.SignInResp;

            /**
             * Encodes the specified SignInResp message. Does not implicitly {@link simplegoactor.client.SignInResp.verify|verify} messages.
             * @param message SignInResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.ISignInResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified SignInResp message, length delimited. Does not implicitly {@link simplegoactor.client.SignInResp.verify|verify} messages.
             * @param message SignInResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.ISignInResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a SignInResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns SignInResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.SignInResp;

            /**
             * Decodes a SignInResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns SignInResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.SignInResp;

            /**
             * Verifies a SignInResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a SignInResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns SignInResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.SignInResp;

            /**
             * Creates a plain object from a SignInResp message. Also converts values to other types if specified.
             * @param message SignInResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.SignInResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this SignInResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for SignInResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a DrawReq. */
        interface IDrawReq {

            /** DrawReq isDouble */
            isDouble?: (boolean|null);
        }

        /** Represents a DrawReq. */
        class DrawReq implements IDrawReq {

            /**
             * Constructs a new DrawReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IDrawReq);

            /** DrawReq isDouble. */
            public isDouble: boolean;

            /**
             * Creates a new DrawReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns DrawReq instance
             */
            public static create(properties?: simplegoactor.client.IDrawReq): simplegoactor.client.DrawReq;

            /**
             * Encodes the specified DrawReq message. Does not implicitly {@link simplegoactor.client.DrawReq.verify|verify} messages.
             * @param message DrawReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IDrawReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified DrawReq message, length delimited. Does not implicitly {@link simplegoactor.client.DrawReq.verify|verify} messages.
             * @param message DrawReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IDrawReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a DrawReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns DrawReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.DrawReq;

            /**
             * Decodes a DrawReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns DrawReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.DrawReq;

            /**
             * Verifies a DrawReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a DrawReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns DrawReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.DrawReq;

            /**
             * Creates a plain object from a DrawReq message. Also converts values to other types if specified.
             * @param message DrawReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.DrawReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this DrawReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for DrawReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a DrawResp. */
        interface IDrawResp {

            /** DrawResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** DrawResp hitIndex */
            hitIndex?: (number|null);

            /** DrawResp drawIndexList */
            drawIndexList?: (number[]|null);

            /** DrawResp isDouble */
            isDouble?: (boolean|null);
        }

        /** Represents a DrawResp. */
        class DrawResp implements IDrawResp {

            /**
             * Constructs a new DrawResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IDrawResp);

            /** DrawResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** DrawResp hitIndex. */
            public hitIndex: number;

            /** DrawResp drawIndexList. */
            public drawIndexList: number[];

            /** DrawResp isDouble. */
            public isDouble: boolean;

            /**
             * Creates a new DrawResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns DrawResp instance
             */
            public static create(properties?: simplegoactor.client.IDrawResp): simplegoactor.client.DrawResp;

            /**
             * Encodes the specified DrawResp message. Does not implicitly {@link simplegoactor.client.DrawResp.verify|verify} messages.
             * @param message DrawResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IDrawResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified DrawResp message, length delimited. Does not implicitly {@link simplegoactor.client.DrawResp.verify|verify} messages.
             * @param message DrawResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IDrawResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a DrawResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns DrawResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.DrawResp;

            /**
             * Decodes a DrawResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns DrawResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.DrawResp;

            /**
             * Verifies a DrawResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a DrawResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns DrawResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.DrawResp;

            /**
             * Creates a plain object from a DrawResp message. Also converts values to other types if specified.
             * @param message DrawResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.DrawResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this DrawResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for DrawResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a DailyTaskBoxReq. */
        interface IDailyTaskBoxReq {

            /** DailyTaskBoxReq boxId */
            boxId?: (number|null);
        }

        /** Represents a DailyTaskBoxReq. */
        class DailyTaskBoxReq implements IDailyTaskBoxReq {

            /**
             * Constructs a new DailyTaskBoxReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IDailyTaskBoxReq);

            /** DailyTaskBoxReq boxId. */
            public boxId: number;

            /**
             * Creates a new DailyTaskBoxReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns DailyTaskBoxReq instance
             */
            public static create(properties?: simplegoactor.client.IDailyTaskBoxReq): simplegoactor.client.DailyTaskBoxReq;

            /**
             * Encodes the specified DailyTaskBoxReq message. Does not implicitly {@link simplegoactor.client.DailyTaskBoxReq.verify|verify} messages.
             * @param message DailyTaskBoxReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IDailyTaskBoxReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified DailyTaskBoxReq message, length delimited. Does not implicitly {@link simplegoactor.client.DailyTaskBoxReq.verify|verify} messages.
             * @param message DailyTaskBoxReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IDailyTaskBoxReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a DailyTaskBoxReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns DailyTaskBoxReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.DailyTaskBoxReq;

            /**
             * Decodes a DailyTaskBoxReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns DailyTaskBoxReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.DailyTaskBoxReq;

            /**
             * Verifies a DailyTaskBoxReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a DailyTaskBoxReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns DailyTaskBoxReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.DailyTaskBoxReq;

            /**
             * Creates a plain object from a DailyTaskBoxReq message. Also converts values to other types if specified.
             * @param message DailyTaskBoxReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.DailyTaskBoxReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this DailyTaskBoxReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for DailyTaskBoxReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a DailyTaskBoxResp. */
        interface IDailyTaskBoxResp {

            /** DailyTaskBoxResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** DailyTaskBoxResp dailyBoxRewardList */
            dailyBoxRewardList?: (simplegoactor.client.IBoxRewardInfo[]|null);
        }

        /** Represents a DailyTaskBoxResp. */
        class DailyTaskBoxResp implements IDailyTaskBoxResp {

            /**
             * Constructs a new DailyTaskBoxResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IDailyTaskBoxResp);

            /** DailyTaskBoxResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** DailyTaskBoxResp dailyBoxRewardList. */
            public dailyBoxRewardList: simplegoactor.client.IBoxRewardInfo[];

            /**
             * Creates a new DailyTaskBoxResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns DailyTaskBoxResp instance
             */
            public static create(properties?: simplegoactor.client.IDailyTaskBoxResp): simplegoactor.client.DailyTaskBoxResp;

            /**
             * Encodes the specified DailyTaskBoxResp message. Does not implicitly {@link simplegoactor.client.DailyTaskBoxResp.verify|verify} messages.
             * @param message DailyTaskBoxResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IDailyTaskBoxResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified DailyTaskBoxResp message, length delimited. Does not implicitly {@link simplegoactor.client.DailyTaskBoxResp.verify|verify} messages.
             * @param message DailyTaskBoxResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IDailyTaskBoxResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a DailyTaskBoxResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns DailyTaskBoxResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.DailyTaskBoxResp;

            /**
             * Decodes a DailyTaskBoxResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns DailyTaskBoxResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.DailyTaskBoxResp;

            /**
             * Verifies a DailyTaskBoxResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a DailyTaskBoxResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns DailyTaskBoxResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.DailyTaskBoxResp;

            /**
             * Creates a plain object from a DailyTaskBoxResp message. Also converts values to other types if specified.
             * @param message DailyTaskBoxResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.DailyTaskBoxResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this DailyTaskBoxResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for DailyTaskBoxResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a ShareGameReq. */
        interface IShareGameReq {
        }

        /** Represents a ShareGameReq. */
        class ShareGameReq implements IShareGameReq {

            /**
             * Constructs a new ShareGameReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IShareGameReq);

            /**
             * Creates a new ShareGameReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns ShareGameReq instance
             */
            public static create(properties?: simplegoactor.client.IShareGameReq): simplegoactor.client.ShareGameReq;

            /**
             * Encodes the specified ShareGameReq message. Does not implicitly {@link simplegoactor.client.ShareGameReq.verify|verify} messages.
             * @param message ShareGameReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IShareGameReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified ShareGameReq message, length delimited. Does not implicitly {@link simplegoactor.client.ShareGameReq.verify|verify} messages.
             * @param message ShareGameReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IShareGameReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a ShareGameReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns ShareGameReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.ShareGameReq;

            /**
             * Decodes a ShareGameReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns ShareGameReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.ShareGameReq;

            /**
             * Verifies a ShareGameReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a ShareGameReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns ShareGameReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.ShareGameReq;

            /**
             * Creates a plain object from a ShareGameReq message. Also converts values to other types if specified.
             * @param message ShareGameReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.ShareGameReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this ShareGameReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for ShareGameReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a ShareGameResp. */
        interface IShareGameResp {

            /** ShareGameResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** ShareGameResp dailyTaskList */
            dailyTaskList?: (number[]|null);

            /** ShareGameResp todayActiveValue */
            todayActiveValue?: (number|null);
        }

        /** Represents a ShareGameResp. */
        class ShareGameResp implements IShareGameResp {

            /**
             * Constructs a new ShareGameResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IShareGameResp);

            /** ShareGameResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** ShareGameResp dailyTaskList. */
            public dailyTaskList: number[];

            /** ShareGameResp todayActiveValue. */
            public todayActiveValue: number;

            /**
             * Creates a new ShareGameResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns ShareGameResp instance
             */
            public static create(properties?: simplegoactor.client.IShareGameResp): simplegoactor.client.ShareGameResp;

            /**
             * Encodes the specified ShareGameResp message. Does not implicitly {@link simplegoactor.client.ShareGameResp.verify|verify} messages.
             * @param message ShareGameResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IShareGameResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified ShareGameResp message, length delimited. Does not implicitly {@link simplegoactor.client.ShareGameResp.verify|verify} messages.
             * @param message ShareGameResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IShareGameResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a ShareGameResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns ShareGameResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.ShareGameResp;

            /**
             * Decodes a ShareGameResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns ShareGameResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.ShareGameResp;

            /**
             * Verifies a ShareGameResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a ShareGameResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns ShareGameResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.ShareGameResp;

            /**
             * Creates a plain object from a ShareGameResp message. Also converts values to other types if specified.
             * @param message ShareGameResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.ShareGameResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this ShareGameResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for ShareGameResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RankListReq. */
        interface IRankListReq {

            /** RankListReq rankType */
            rankType?: (simplegoactor.client.RankType|null);
        }

        /** Represents a RankListReq. */
        class RankListReq implements IRankListReq {

            /**
             * Constructs a new RankListReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRankListReq);

            /** RankListReq rankType. */
            public rankType: simplegoactor.client.RankType;

            /**
             * Creates a new RankListReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RankListReq instance
             */
            public static create(properties?: simplegoactor.client.IRankListReq): simplegoactor.client.RankListReq;

            /**
             * Encodes the specified RankListReq message. Does not implicitly {@link simplegoactor.client.RankListReq.verify|verify} messages.
             * @param message RankListReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRankListReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RankListReq message, length delimited. Does not implicitly {@link simplegoactor.client.RankListReq.verify|verify} messages.
             * @param message RankListReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRankListReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RankListReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RankListReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RankListReq;

            /**
             * Decodes a RankListReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RankListReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RankListReq;

            /**
             * Verifies a RankListReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RankListReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RankListReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RankListReq;

            /**
             * Creates a plain object from a RankListReq message. Also converts values to other types if specified.
             * @param message RankListReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RankListReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RankListReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RankListReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a RankListResp. */
        interface IRankListResp {

            /** RankListResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** RankListResp rankType */
            rankType?: (simplegoactor.client.RankType|null);

            /** RankListResp ranks */
            ranks?: (simplegoactor.client.IRankUserEntry[]|null);

            /** RankListResp myRanking */
            myRanking?: (number|null);
        }

        /** Represents a RankListResp. */
        class RankListResp implements IRankListResp {

            /**
             * Constructs a new RankListResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IRankListResp);

            /** RankListResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** RankListResp rankType. */
            public rankType: simplegoactor.client.RankType;

            /** RankListResp ranks. */
            public ranks: simplegoactor.client.IRankUserEntry[];

            /** RankListResp myRanking. */
            public myRanking: number;

            /**
             * Creates a new RankListResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns RankListResp instance
             */
            public static create(properties?: simplegoactor.client.IRankListResp): simplegoactor.client.RankListResp;

            /**
             * Encodes the specified RankListResp message. Does not implicitly {@link simplegoactor.client.RankListResp.verify|verify} messages.
             * @param message RankListResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IRankListResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified RankListResp message, length delimited. Does not implicitly {@link simplegoactor.client.RankListResp.verify|verify} messages.
             * @param message RankListResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IRankListResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a RankListResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns RankListResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.RankListResp;

            /**
             * Decodes a RankListResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns RankListResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.RankListResp;

            /**
             * Verifies a RankListResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a RankListResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns RankListResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.RankListResp;

            /**
             * Creates a plain object from a RankListResp message. Also converts values to other types if specified.
             * @param message RankListResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.RankListResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this RankListResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for RankListResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a HistoryListReq. */
        interface IHistoryListReq {
        }

        /** Represents a HistoryListReq. */
        class HistoryListReq implements IHistoryListReq {

            /**
             * Constructs a new HistoryListReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHistoryListReq);

            /**
             * Creates a new HistoryListReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HistoryListReq instance
             */
            public static create(properties?: simplegoactor.client.IHistoryListReq): simplegoactor.client.HistoryListReq;

            /**
             * Encodes the specified HistoryListReq message. Does not implicitly {@link simplegoactor.client.HistoryListReq.verify|verify} messages.
             * @param message HistoryListReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHistoryListReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HistoryListReq message, length delimited. Does not implicitly {@link simplegoactor.client.HistoryListReq.verify|verify} messages.
             * @param message HistoryListReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHistoryListReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HistoryListReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HistoryListReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HistoryListReq;

            /**
             * Decodes a HistoryListReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HistoryListReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HistoryListReq;

            /**
             * Verifies a HistoryListReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HistoryListReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HistoryListReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HistoryListReq;

            /**
             * Creates a plain object from a HistoryListReq message. Also converts values to other types if specified.
             * @param message HistoryListReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HistoryListReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HistoryListReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HistoryListReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a HistoryListResp. */
        interface IHistoryListResp {

            /** HistoryListResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** HistoryListResp records */
            records?: (simplegoactor.client.IHistoryRecordSummary[]|null);
        }

        /** Represents a HistoryListResp. */
        class HistoryListResp implements IHistoryListResp {

            /**
             * Constructs a new HistoryListResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHistoryListResp);

            /** HistoryListResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** HistoryListResp records. */
            public records: simplegoactor.client.IHistoryRecordSummary[];

            /**
             * Creates a new HistoryListResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HistoryListResp instance
             */
            public static create(properties?: simplegoactor.client.IHistoryListResp): simplegoactor.client.HistoryListResp;

            /**
             * Encodes the specified HistoryListResp message. Does not implicitly {@link simplegoactor.client.HistoryListResp.verify|verify} messages.
             * @param message HistoryListResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHistoryListResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HistoryListResp message, length delimited. Does not implicitly {@link simplegoactor.client.HistoryListResp.verify|verify} messages.
             * @param message HistoryListResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHistoryListResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HistoryListResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HistoryListResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HistoryListResp;

            /**
             * Decodes a HistoryListResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HistoryListResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HistoryListResp;

            /**
             * Verifies a HistoryListResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HistoryListResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HistoryListResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HistoryListResp;

            /**
             * Creates a plain object from a HistoryListResp message. Also converts values to other types if specified.
             * @param message HistoryListResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HistoryListResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HistoryListResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HistoryListResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a HistoryDetailReq. */
        interface IHistoryDetailReq {

            /** HistoryDetailReq battleId */
            battleId?: (number|Long|null);
        }

        /** Represents a HistoryDetailReq. */
        class HistoryDetailReq implements IHistoryDetailReq {

            /**
             * Constructs a new HistoryDetailReq.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHistoryDetailReq);

            /** HistoryDetailReq battleId. */
            public battleId: (number|Long);

            /**
             * Creates a new HistoryDetailReq instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HistoryDetailReq instance
             */
            public static create(properties?: simplegoactor.client.IHistoryDetailReq): simplegoactor.client.HistoryDetailReq;

            /**
             * Encodes the specified HistoryDetailReq message. Does not implicitly {@link simplegoactor.client.HistoryDetailReq.verify|verify} messages.
             * @param message HistoryDetailReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHistoryDetailReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HistoryDetailReq message, length delimited. Does not implicitly {@link simplegoactor.client.HistoryDetailReq.verify|verify} messages.
             * @param message HistoryDetailReq message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHistoryDetailReq, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HistoryDetailReq message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HistoryDetailReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HistoryDetailReq;

            /**
             * Decodes a HistoryDetailReq message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HistoryDetailReq
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HistoryDetailReq;

            /**
             * Verifies a HistoryDetailReq message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HistoryDetailReq message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HistoryDetailReq
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HistoryDetailReq;

            /**
             * Creates a plain object from a HistoryDetailReq message. Also converts values to other types if specified.
             * @param message HistoryDetailReq
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HistoryDetailReq, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HistoryDetailReq to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HistoryDetailReq
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }

        /** Properties of a HistoryDetailResp. */
        interface IHistoryDetailResp {

            /** HistoryDetailResp code */
            code?: (simplegoactor.client.ErrorCode|null);

            /** HistoryDetailResp battleId */
            battleId?: (number|Long|null);

            /** HistoryDetailResp detailData */
            detailData?: (string|null);
        }

        /** Represents a HistoryDetailResp. */
        class HistoryDetailResp implements IHistoryDetailResp {

            /**
             * Constructs a new HistoryDetailResp.
             * @param [properties] Properties to set
             */
            constructor(properties?: simplegoactor.client.IHistoryDetailResp);

            /** HistoryDetailResp code. */
            public code: simplegoactor.client.ErrorCode;

            /** HistoryDetailResp battleId. */
            public battleId: (number|Long);

            /** HistoryDetailResp detailData. */
            public detailData: string;

            /**
             * Creates a new HistoryDetailResp instance using the specified properties.
             * @param [properties] Properties to set
             * @returns HistoryDetailResp instance
             */
            public static create(properties?: simplegoactor.client.IHistoryDetailResp): simplegoactor.client.HistoryDetailResp;

            /**
             * Encodes the specified HistoryDetailResp message. Does not implicitly {@link simplegoactor.client.HistoryDetailResp.verify|verify} messages.
             * @param message HistoryDetailResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encode(message: simplegoactor.client.IHistoryDetailResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Encodes the specified HistoryDetailResp message, length delimited. Does not implicitly {@link simplegoactor.client.HistoryDetailResp.verify|verify} messages.
             * @param message HistoryDetailResp message or plain object to encode
             * @param [writer] Writer to encode to
             * @returns Writer
             */
            public static encodeDelimited(message: simplegoactor.client.IHistoryDetailResp, writer?: $protobuf.Writer): $protobuf.Writer;

            /**
             * Decodes a HistoryDetailResp message from the specified reader or buffer.
             * @param reader Reader or buffer to decode from
             * @param [length] Message length if known beforehand
             * @returns HistoryDetailResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): simplegoactor.client.HistoryDetailResp;

            /**
             * Decodes a HistoryDetailResp message from the specified reader or buffer, length delimited.
             * @param reader Reader or buffer to decode from
             * @returns HistoryDetailResp
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): simplegoactor.client.HistoryDetailResp;

            /**
             * Verifies a HistoryDetailResp message.
             * @param message Plain object to verify
             * @returns `null` if valid, otherwise the reason why it is not
             */
            public static verify(message: { [k: string]: any }): (string|null);

            /**
             * Creates a HistoryDetailResp message from a plain object. Also converts values to their respective internal types.
             * @param object Plain object
             * @returns HistoryDetailResp
             */
            public static fromObject(object: { [k: string]: any }): simplegoactor.client.HistoryDetailResp;

            /**
             * Creates a plain object from a HistoryDetailResp message. Also converts values to other types if specified.
             * @param message HistoryDetailResp
             * @param [options] Conversion options
             * @returns Plain object
             */
            public static toObject(message: simplegoactor.client.HistoryDetailResp, options?: $protobuf.IConversionOptions): { [k: string]: any };

            /**
             * Converts this HistoryDetailResp to JSON.
             * @returns JSON object
             */
            public toJSON(): { [k: string]: any };

            /**
             * Gets the default type url for HistoryDetailResp
             * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns The default type url
             */
            public static getTypeUrl(typeUrlPrefix?: string): string;
        }
    }
}
