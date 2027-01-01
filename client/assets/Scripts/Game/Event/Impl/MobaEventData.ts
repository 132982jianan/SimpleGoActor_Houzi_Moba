import { IEventData } from '../IProcessEvent';

export class BattleKillEventData implements IEventData {
    constructor(
        public readonly killerId: number,
        public readonly victimId: number,
        public readonly killerName: string,
        public readonly victimName: string,
    ) {}
}

export class BattleScoreEventData implements IEventData {
    constructor(
        public readonly blueScore: number,
        public readonly redScore: number,
    ) {}
}

export class BattleGameOverEventData implements IEventData {
    constructor(
        public readonly isHistoryMode: boolean,
        public readonly detailJson: string,
    ) {}
}
