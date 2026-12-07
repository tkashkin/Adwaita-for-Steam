import { setupOverlayScrollbars } from "../utils/overlay-scrollbars.js";

setupOverlayScrollbars(
    ".FriendsListContent > .friendlistListContainer",             // Friends list
    ".ChatRoomListContainerParent > .chatRoomListContainer",        // Group chats list
    ".ChatHistoryContainer > .chatHistoryScroll"                   // Conversation history
);
