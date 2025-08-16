-- Steam user
CREATE TABLE IF NOT EXISTS users
(
    id TEXT PRIMARY KEY
);

-- Static info about a game (shared by all users)
CREATE TABLE IF NOT EXISTS games
(
    appid                       INTEGER PRIMARY KEY,
    name                        TEXT    NOT NULL,
    img_icon_url                TEXT,
    has_community_visible_stats BOOLEAN NOT NULL,
    last_updated                INTEGER
);

-- Achievements that belong to a game
CREATE TABLE IF NOT EXISTS achievements
(
    name        TEXT PRIMARY KEY,
    appid       INTEGER NOT NULL,
    pretty_name TEXT,
    description TEXT,
    FOREIGN KEY (appid) REFERENCES games (appid) ON DELETE CASCADE
);

-- Per-user info about the owned and borrowed games
CREATE TABLE IF NOT EXISTS user_games
(
    user_id                   TEXT    NOT NULL,
    appid                INTEGER NOT NULL,
    playtime_2weeks           INTEGER NOT NULL DEFAULT 0,
    playtime_forever          INTEGER NOT NULL DEFAULT 0,
    borrowed                  BOOLEAN NOT NULL DEFAULT 0,
    last_updated_stats        INTEGER,
    last_updated_achievements INTEGER,
    PRIMARY KEY (user_id, appid),
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (appid) REFERENCES games (appid) ON DELETE CASCADE
);

-- Per-user achievement status
CREATE TABLE IF NOT EXISTS user_achievements
(
    user_id        TEXT    NOT NULL,
    achievement_id INTEGER NOT NULL,
    PRIMARY KEY (user_id, achievement_id),
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (achievement_id) REFERENCES achievements (id) ON DELETE CASCADE
);