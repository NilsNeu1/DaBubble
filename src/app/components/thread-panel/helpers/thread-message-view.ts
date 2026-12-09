import { Reaction, ReactionUser } from '../../../core/models/message.model';
import { ThreadReply } from '../../../core/models/reply.model';
import { AppUser } from '../../../core/models/user.model';

export interface ThreadReactionUser extends ReactionUser {
    isCurrentUser: boolean;
}

export interface ThreadReaction {
    icon: string;
    reactedBy: ThreadReactionUser[];
}

export interface ThreadMessage {
    id: string;
    senderId: string;
    senderName: string;
    senderImageUrl: string;
    timestamp: string;
    text: string;
    reactions: ThreadReaction[];
    isOwnMessage: boolean;
}

/** Resolves live reaction participant names and current-user flags. */
export function mapThreadReactions(
    reactions: Reaction[],
    currentUserId: string | undefined,
    users: ReadonlyMap<string, AppUser>
): ThreadReaction[] {
    return reactions.map((reaction) => ({
        icon: reaction.icon,
        reactedBy: reaction.reactedBy.map((user) => ({
            ...user,
            name: users.get(user.uid)?.name ?? user.name,
            isCurrentUser: user.uid === currentUserId
        }))
    }));
}

/** Formats a reply timestamp for display in the thread. */
export function formatThreadTimestamp(timestamp: number): string {
    return new Date(timestamp).toLocaleTimeString('de-DE', {
        hour: '2-digit',
        minute: '2-digit'
    }) + ' Uhr';
}

/** Converts a stored reply into its live display model. */
export function mapThreadReply(
    reply: ThreadReply,
    currentUserId: string | undefined,
    users: ReadonlyMap<string, AppUser>
): ThreadMessage {
    const sender = users.get(reply.senderId);
    return {
        id: reply.id,
        senderId: reply.senderId,
        senderName: sender?.name ?? reply.senderName,
        senderImageUrl: sender?.avatarUrl ?? reply.senderImageUrl,
        timestamp: formatThreadTimestamp(reply.timestamp),
        text: reply.text,
        reactions: mapThreadReactions(reply.reactions ?? [], currentUserId, users),
        isOwnMessage: reply.senderId === currentUserId
    };
}