import { Button, Color, Label, Node, UITransform, instantiate } from 'cc';
import { simplegoactor } from '../../../Proto/clientProto';
import { BaseUI } from '../../ClientCore/BaseUI';
import { ToastManager } from '../../ClientCore/UI/ToastManager';
import { UIManager } from '../../ClientCore/UIManager';
import { ConfigManager } from '../../Config/ConfigManager';
import { BattleHelper } from '../Helper/BattleHelper';
import { MobaHelper } from '../Helper/MobaHelper';
import { IProcessNet } from '../Network/IProcessNet';
import { NetManager } from '../Network/NetManager';
import { loadSpriteInto } from '../Helper/UIHelper';

const pb = simplegoactor.client;

/** 关注与直播观战列表界面（动态挂载至 UI/Prefabs/UIFollow，区分好友在线列表与直播观战列表） */
export class UIFollow extends BaseUI implements IProcessNet {
    private listContent: Node | null = null;
    private rowTemplate: Node | null = null;
    private emptyHint: Node | null = null;
    private isLiveListMode = false;

    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this), true);
        this.rowTemplate = this.findByName('UIFollowItem');
        this.listContent = this.rowTemplate?.parent ?? null;
        if (this.rowTemplate) {
            this.rowTemplate.active = false;
        }
        this.renderFollows([]);
    }

    public onOpen(args?: unknown): void {
        const opts = (args as { mode?: 'live' | 'online' } | undefined) ?? {};
        this.isLiveListMode = opts.mode === 'live';
        const titleLb = this.findByName('Title')?.getComponent(Label);
        if (titleLb) {
            titleLb.string = this.isLiveListMode ? '直播观战列表' : '关注列表';
        }
        const hintLb = this.ensureEmptyHint().getComponent(Label);
        if (hintLb) {
            hintLb.string = this.isLiveListMode
                ? '当前暂无好友正在直播对战，关注好友后可在其对局时进入观战'
                : '暂无在线关注好友，可在「邀请」中搜索玩家';
        }
        this.renderFollows([]);
        MobaHelper.sendFollowList(
            this.isLiveListMode ? pb.QueryUserState.QUERY_STATE_LIVE : pb.QueryUserState.QUERY_STATE_ONLINE,
        );
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    public watchLive(targetPlayerId: number): void {
        BattleHelper.sendLiveEnter(targetPlayerId);
    }

    private ensureEmptyHint(): Node {
        if (this.emptyHint && this.emptyHint.isValid) return this.emptyHint;
        const panel = this.findByName('Panel') ?? this.node;
        const n = new Node('FollowEmptyHint');
        n.layer = 1 << 25;
        n.addComponent(UITransform).setContentSize(560, 60);
        n.setPosition(0, 0, 0);
        const lb = n.addComponent(Label);
        lb.string = '暂无在线关注好友，可在「邀请」中搜索玩家';
        lb.fontSize = 20;
        lb.lineHeight = 28;
        lb.color = new Color(220, 232, 245, 220);
        panel.addChild(n);
        this.emptyHint = n;
        return n;
    }

    private renderFollows(follows: simplegoactor.client.IPlayerProfile[]): void {
        if (!this.listContent || !this.rowTemplate) return;
        for (const child of [...this.listContent.children]) {
            if (child !== this.rowTemplate) child.destroy();
        }

        const hint = this.ensureEmptyHint();
        hint.active = follows.length === 0;
        const tables = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables : null;

        for (const u of follows) {
            const row = instantiate(this.rowTemplate);
            row.active = true;
            row.name = `Follow_${u.playerId}`;
            this.listContent.addChild(row);

            const heroId = Number(u.selectedHero?.heroId ?? 1);
            const heroCfg = tables?.TbCharacterDefine.get(heroId);
            const avatarPath = heroCfg?.avatar ? `UI/Avatars/${heroCfg.avatar}/spriteFrame` : 'UI/Avatars/jianXianHead/spriteFrame';
            loadSpriteInto(row.getChildByName('imgSprite'), avatarPath);

            const nameLb = row.getChildByName('nickNameLabel')?.getComponent(Label);
            if (nameLb) nameLb.string = u.nickname ?? `玩家#${u.playerId}`;
            const lvLb = row.getChildByName('levelLabel')?.getComponent(Label);
            if (lvLb) lvLb.string = `Lv.${u.selectedHero?.level ?? 1}`;
            const fensiLb = row.getChildByName('fensiLabel')?.getComponent(Label);
            if (fensiLb) fensiLb.string = `粉丝 ${u.fansCount ?? 0}`;
            const attLb = row.getChildByName('attLabel')?.getComponent(Label);
            if (attLb) attLb.string = `攻 ${u.selectedHero?.att ?? 0}`;
            const defLb = row.getChildByName('defLabel')?.getComponent(Label);
            if (defLb) defLb.string = `防 ${u.selectedHero?.def ?? 0}`;

            const online = Boolean(u.online);
            const inGame = u.userStatus === pb.UserStatus.USER_STATUS_GAME;
            const onLb = row.getChildByName('onLineLabel');
            const offLb = row.getChildByName('offLineLabel');
            const stLb = row.getChildByName('statusLabel')?.getComponent(Label);
            if (onLb) onLb.active = online && !inGame;
            if (offLb) offLb.active = !online;
            if (stLb) stLb.string = inGame ? '对局中(可观战)' : online ? '在线' : '离线';

            const btnNode = row.getChildByName('inviteButton');
            const btn = btnNode?.getComponent(Button) ?? btnNode?.addComponent(Button);
            const btnLb = btnNode?.getChildByName('Label')?.getComponent(Label);
            if (btnLb) btnLb.string = inGame ? '观战' : '邀请';
            if (btn) {
                btn.node.on(
                    Button.EventType.CLICK,
                    () => {
                        const pid = Number(u.playerId ?? 0);
                        if (inGame) this.watchLive(pid);
                        else MobaHelper.sendRoomInvite(pid, pb.TeamType.TEAM_TYPE_MY);
                    },
                    this,
                );
            }
        }
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId === pb.MsgId.FOLLOW_LIST_RESP) {
            const resp = message as simplegoactor.client.FollowListResp;
            this.renderFollows(resp.follows ?? []);
        } else if (msgId === pb.MsgId.FOLLOW_OP_RESP) {
            const resp = message as simplegoactor.client.FollowOpResp;
            ToastManager.Instance.show(resp.isFollow ? '关注成功' : '已取消关注');
            MobaHelper.sendFollowList(pb.QueryUserState.QUERY_STATE_ONLINE);
        }
    }
}
