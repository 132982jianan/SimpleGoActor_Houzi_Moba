import { Button, Color, EditBox, Label, Node, UITransform } from 'cc';
import { simplegoactor } from '../../../Proto/clientProto';
import { BaseUI } from '../../ClientCore/BaseUI';
import { ToastManager } from '../../ClientCore/UI/ToastManager';
import { UIManager } from '../../ClientCore/UIManager';
import { ConfigManager } from '../../Config/ConfigManager';
import { MobaHelper } from '../Helper/MobaHelper';
import { IProcessNet } from '../Network/IProcessNet';
import { NetManager } from '../Network/NetManager';
import { ServerDataManager } from '../Network/ServerDataManager';
import { loadSpriteInto } from '../Helper/UIHelper';

const pb = simplegoactor.client;

/** 好友搜索与房间邀请界面（动态挂载至 UI/Prefabs/UIInvite，保留“昵称”标签并在中部展示提示与候选列表） */
export class UIInvite extends BaseUI implements IProcessNet {
    private searchInput: EditBox | null = null;
    private hintLabel: Label | null = null;
    private readonly slotPlayers: Array<number> = [0, 0, 0];

    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.searchInput = this.findByName('nickNameInputField')?.getComponent(EditBox) ?? null;
        const fieldLabel = this.findByName('Message')?.getComponent(Label);
        if (fieldLabel) fieldLabel.string = '昵称';
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this), true);

        const panel = this.findByName('Panel') ?? this.node;
        const hintNode = new Node('InviteHintLabel');
        hintNode.layer = 1 << 25;
        hintNode.addComponent(UITransform).setContentSize(560, 60);
        hintNode.setPosition(0, -10, 0);
        this.hintLabel = hintNode.addComponent(Label);
        this.hintLabel.fontSize = 20;
        this.hintLabel.lineHeight = 28;
        this.hintLabel.color = new Color(255, 245, 215, 235);
        this.hintLabel.string = '请输入玩家昵称点击「搜索」，或点击「关注列表」';
        panel.addChild(hintNode);

        for (let i = 1; i <= 3; i++) {
            const slot = this.findByName(`UserNode${i}`);
            if (!slot) continue;
            slot.active = false;
            const inviteBtn = slot.getChildByName('ButtonInvite');
            const btn = inviteBtn?.getComponent(Button) ?? inviteBtn?.addComponent(Button);
            const idx = i - 1;
            btn?.node.on(
                Button.EventType.CLICK,
                () => {
                    const targetId = this.slotPlayers[idx];
                    if (targetId <= 0) return;
                    if (!ServerDataManager.Instance.currentRoom) {
                        MobaHelper.sendRoomMy();
                        ToastManager.Instance.show('正在创建组队房间，请稍候再次点击邀请');
                        return;
                    }
                    this.invite(targetId);
                },
                this,
            );
        }

        this.bindClickByName('ButtonSearch', () => {
            const kw = (this.searchInput?.string ?? '').trim();
            if (!kw) {
                ToastManager.Instance.show('请输入玩家昵称关键词（例如 jn）');
                return;
            }
            if (this.hintLabel) {
                this.hintLabel.node.active = true;
                this.hintLabel.string = `正在搜索 "${kw}"...`;
            }
            MobaHelper.sendPlayerSearch(kw);
        });
        this.bindClickByName('ButtonFollow', () => {
            if (this.hintLabel) {
                this.hintLabel.node.active = true;
                this.hintLabel.string = '正在加载在线关注好友...';
            }
            MobaHelper.sendFollowList(pb.QueryUserState.QUERY_STATE_ONLINE);
        });
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    private renderCandidateSlots(candidates: Array<{ playerId: number; nickname: string; heroId: number }>): void {
        const tables = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables : null;
        for (let i = 0; i < 3; i++) {
            const slot = this.findByName(`UserNode${i + 1}`);
            if (!slot) continue;
            const c = candidates[i];
            if (!c) {
                slot.active = false;
                this.slotPlayers[i] = 0;
                continue;
            }
            slot.active = true;
            this.slotPlayers[i] = c.playerId;

            const nameLb = slot.getChildByName('Label')?.getComponent(Label);
            if (nameLb) nameLb.string = c.nickname;
            const heroCfg = tables?.TbCharacterDefine.get(c.heroId || 1);
            const avPath = heroCfg?.avatar ? `UI/Avatars/${heroCfg.avatar}/spriteFrame` : 'UI/Avatars/jianXianHead/spriteFrame';
            loadSpriteInto(slot.getChildByName('Sprite'), avPath);
        }
        if (this.hintLabel) {
            this.hintLabel.node.active = candidates.length === 0;
            if (candidates.length === 0) {
                this.hintLabel.string = '未找到匹配的玩家';
            }
        }
    }

    public invite(playerId: number, teamType = pb.TeamType.TEAM_TYPE_MY): void {
        MobaHelper.sendRoomInvite(playerId, teamType);
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId === pb.MsgId.PLAYER_SEARCH_RESP) {
            const resp = message as simplegoactor.client.PlayerSearchResp;
            const list = (resp.members ?? []).map((m) => ({
                playerId: Number(m.playerId ?? 0),
                nickname: m.nickname ?? `玩家#${m.playerId}`,
                heroId: Number(m.heroId ?? 1),
            }));
            this.renderCandidateSlots(list);
        } else if (msgId === pb.MsgId.FOLLOW_LIST_RESP) {
            const resp = message as simplegoactor.client.FollowListResp;
            const list = (resp.follows ?? []).map((u) => ({
                playerId: Number(u.playerId ?? 0),
                nickname: u.nickname ?? `玩家#${u.playerId}`,
                heroId: Number(u.selectedHero?.heroId ?? 1),
            }));
            this.renderCandidateSlots(list);
        } else if (msgId === pb.MsgId.ROOM_INVITE_RESP) {
            const resp = message as simplegoactor.client.RoomInviteResp;
            if (resp.code === pb.ErrorCode.ERROR_CODE_OK) {
                ToastManager.Instance.show('已发送好友组队邀请');
            } else if (resp.code === pb.ErrorCode.ROOM_NOT_IN_ROOM) {
                ToastManager.Instance.show('请先点击大厅「我的组队房间」创建房间后再邀请');
            } else if (resp.code === pb.ErrorCode.ROOM_TARGET_BUSY) {
                ToastManager.Instance.show('对方当前离线或正在对局中');
            } else {
                ToastManager.Instance.show(`邀请失败(${resp.code})`);
            }
        }
    }
}
