import { Button, EditBox, Label, Node, RichText, Sprite, instantiate } from 'cc';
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

/** 多频道聊天界面（动态挂载至 UI/Prefabs/UIChat，支持综合/私聊/房间切换、表情面板与实时消息渲染） */
export class UIChat extends BaseUI implements IProcessNet {
    public currentChannel: simplegoactor.client.ChatChannel = pb.ChatChannel.CHAT_CHANNEL_COMP;
    private compTemplate: Node | null = null;
    private compContent: Node | null = null;
    private emojiPanel: Node | null = null;
    private emojiPopulated = false;

    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this), true);
        this.bindClickByName('back', () => UIManager.Instance.hideSelfWindow(this));

        const compRoot = this.findByName('compChatContent');
        this.compTemplate = compRoot?.getChildByPath('chatScrollView/view/content/UIChatItem') ?? null;
        this.compContent = this.compTemplate?.parent ?? null;
        if (this.compTemplate) this.compTemplate.active = false;

        this.emojiPanel = this.findByName('chatIconBg');
        if (this.emojiPanel) this.emojiPanel.active = false;

        this.bindClickByName('charIconSprite', () => {
            if (!this.emojiPanel) return;
            if (!this.emojiPopulated) {
                this.populateEmojiPicker();
            }
            this.emojiPanel.active = !this.emojiPanel.active;
        });

        this.bindClickByName('compButton', () => this.switchChannel(pb.ChatChannel.CHAT_CHANNEL_COMP));
        this.bindClickByName('privateButton', () => this.switchChannel(pb.ChatChannel.CHAT_CHANNEL_PRIVATE));
        this.bindClickByName('roomButton', () => this.switchChannel(pb.ChatChannel.CHAT_CHANNEL_ROOM));
        this.bindClickByName('sendButton', () => {
            const edit = this.findByName('chatEditBox')?.getComponent(EditBox) ?? this.node.getComponentInChildren(EditBox);
            const text = (edit?.string ?? '').trim();
            if (!text) {
                ToastManager.Instance.show('请输入聊天内容');
                return;
            }
            this.sendText(text);
            if (edit) edit.string = '';
            if (this.emojiPanel) this.emojiPanel.active = false;
        });

        this.switchChannel(pb.ChatChannel.CHAT_CHANNEL_COMP);
    }

    private populateEmojiPicker(): void {
        if (!this.emojiPanel) return;
        this.emojiPopulated = true;
        const tpl = this.emojiPanel.getChildByName('Sprite1');
        const rich = this.compTemplate?.getChildByPath('myUser/bubbleSprite/contentRichText')?.getComponent(RichText);
        const atlas = rich?.imageAtlas;
        const frames = atlas ? atlas.getSpriteFrames() : [];
        if (!tpl || frames.length === 0) return;

        tpl.active = false;
        for (const child of [...this.emojiPanel.children]) {
            if (child !== tpl) child.destroy();
        }

        const sorted = [...frames].sort((a, b) => a.name.localeCompare(b.name)).slice(0, 30);
        for (const sf of sorted) {
            const item = instantiate(tpl);
            item.active = true;
            item.name = `Emoji_${sf.name}`;
            const sp = item.getComponent(Sprite);
            if (sp) sp.spriteFrame = sf;
            const btn = item.getComponent(Button) ?? item.addComponent(Button);
            btn.node.on(
                Button.EventType.CLICK,
                () => {
                    const edit = this.findByName('chatEditBox')?.getComponent(EditBox) ?? this.node.getComponentInChildren(EditBox);
                    const tag = `[#${sf.name}]`;
                    if (edit) {
                        edit.string = `${edit.string ?? ''}${tag}`;
                    } else {
                        this.sendText(tag);
                    }
                    if (this.emojiPanel) this.emojiPanel.active = false;
                },
                this,
            );
            this.emojiPanel.addChild(item);
        }
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    private switchChannel(ch: simplegoactor.client.ChatChannel): void {
        this.currentChannel = ch;
        const compRoot = this.findByName('compChatContent');
        const priRoot = this.findByName('privateChatContent');
        const roomRoot = this.findByName('roomChatContent');
        if (compRoot) compRoot.active = ch === pb.ChatChannel.CHAT_CHANNEL_COMP;
        if (priRoot) priRoot.active = ch === pb.ChatChannel.CHAT_CHANNEL_PRIVATE;
        if (roomRoot) roomRoot.active = ch === pb.ChatChannel.CHAT_CHANNEL_ROOM;
        this.renderMessages();
    }

    private formatRichContent(raw: string): string {
        return raw.replace(/\[#([^\]]+)\]/g, (_m, name: string) => `<img src='${name}'/>`);
    }

    private renderMessages(): void {
        if (!this.compContent || !this.compTemplate) return;
        for (const child of [...this.compContent.children]) {
            if (child !== this.compTemplate) child.destroy();
        }
        const list =
            this.currentChannel === pb.ChatChannel.CHAT_CHANNEL_COMP
                ? ServerDataManager.Instance.compChats
                : this.currentChannel === pb.ChatChannel.CHAT_CHANNEL_PRIVATE
                  ? ServerDataManager.Instance.privateChats
                  : ServerDataManager.Instance.roomChats;
        const selfId = ServerDataManager.Instance.selfPlayerId;
        const tables = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables : null;

        for (const msg of list.slice(-30)) {
            const row = instantiate(this.compTemplate);
            row.active = true;
            this.compContent.addChild(row);
            const isMine = Number(msg.fromId ?? 0) === selfId;
            const myNode = row.getChildByName('myUser');
            const otherNode = row.getChildByName('otherUser');
            if (myNode) myNode.active = isMine;
            if (otherNode) otherNode.active = !isMine;
            const holder = isMine ? myNode : otherNode;
            if (holder) {
                const nameLb = holder.getChildByName('nickNameLabel')?.getComponent(Label);
                if (nameLb) nameLb.string = msg.fromName ?? `玩家#${msg.fromId}`;
                const lvLb = holder.getChildByName('levelLabel')?.getComponent(Label);
                if (lvLb) lvLb.string = `Lv.${msg.fromLevel ?? 1}`;
                const rich = holder.getChildByPath('bubbleSprite/contentRichText')?.getComponent(RichText);
                if (rich) rich.string = this.formatRichContent(msg.content ?? '');
                const heroCfg = tables?.TbCharacterDefine.get(Number(msg.fromHeroId ?? 1));
                const avPath = heroCfg?.avatar ? `UI/Avatars/${heroCfg.avatar}/spriteFrame` : 'UI/Avatars/jianXianHead/spriteFrame';
                loadSpriteInto(holder.getChildByName('Sprite'), avPath);
            }
        }
    }

    public sendText(content: string, toId = 0): void {
        MobaHelper.sendChat({
            channel: this.currentChannel,
            toId,
            content,
            chatRoomType: pb.ChatRoomType.CHAT_ROOM_TYPE_ROOM,
            scopeType: pb.ChatScopeType.CHAT_SCOPE_ALL,
        });
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, _message: unknown): void {
        if (msgId === pb.MsgId.CHAT_MSG_PUSH) {
            this.renderMessages();
        }
    }
}
