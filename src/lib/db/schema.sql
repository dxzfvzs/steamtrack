-- Steam user
CREATE TABLE IF NOT EXISTS users
(
    id TEXT PRIMARY KEY -- steamid64
);

-- Static info about a game (shared by all users)
CREATE TABLE IF NOT EXISTS games
(
    appid                       INTEGER PRIMARY KEY,
    name                        TEXT    NOT NULL,
    img_icon_url                TEXT,
    has_community_visible_stats BOOLEAN NOT NULL
);

-- Achievements that belong to a game
CREATE TABLE IF NOT EXISTS achievements
(
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    game_appid  INTEGER NOT NULL,
    name        TEXT    NOT NULL,
    description TEXT,
    FOREIGN KEY (game_appid) REFERENCES games (appid) ON DELETE CASCADE
);

-- Per-user info about the owned game
CREATE TABLE IF NOT EXISTS user_owned_games
(
    user_id          TEXT    NOT NULL,
    game_appid       INTEGER NOT NULL,
    playtime_2weeks  INTEGER NOT NULL DEFAULT 0,
    playtime_forever INTEGER NOT NULL DEFAULT 0,
    borrowed         BOOLEAN NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, game_appid),
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (game_appid) REFERENCES games (appid) ON DELETE CASCADE
);

-- Per-user achievement status
CREATE TABLE IF NOT EXISTS user_achievements
(
    user_id        TEXT    NOT NULL,
    achievement_id INTEGER NOT NULL,
    achieved       BOOLEAN NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, achievement_id),
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (achievement_id) REFERENCES achievements (id) ON DELETE CASCADE
);
