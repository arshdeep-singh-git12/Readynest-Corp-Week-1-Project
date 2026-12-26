import { useState } from "react";
import { getToken } from "../services/api";
import avatarBlazergirl from "../assets/avatars/avatar-blazergirl.png";
import avatarNavyguy from "../assets/avatars/avatar-navyguy.png";
import avatarSuitbeard from "../assets/avatars/avatar-suitbeard.png";
import avatarGlasses from "../assets/avatars/avatar-glasses.png";
import avatarTeal from "../assets/avatars/avatar-teal.png";
import avatarSardar from "../assets/avatars/avatar-sardar.png";
import "./Avatar.css";

const CHAR_IMAGES = {
  "char:blazergirl": avatarBlazergirl,
  "char:navyguy": avatarNavyguy,
  "char:suitbeard": avatarSuitbeard,
  "char:glasses": avatarGlasses,
  "char:teal": avatarTeal,
  "char:sardar": avatarSardar,
};

function buildAuthImgUrl(url) {
  if (!url) return "";
  if (url.startsWith("blob:") || url.startsWith("data:")) return url;
  const token = getToken();
  return token ? `${url}?token=${encodeURIComponent(token)}` : url;
}

export default function Avatar({ user, avatarUrlOverride, size = "md" }) {
  const [imgFailed, setImgFailed] = useState(false);

  const initials = (
    user?.initials ||
    (user?.name || user?.email || "WS").slice(0, 2)
  ).toUpperCase();

  const rawAvatar =
    avatarUrlOverride !== undefined ? avatarUrlOverride : user?.avatarUrl;

  const charAsset = rawAvatar ? CHAR_IMAGES[rawAvatar] : null;
  const isPreset = rawAvatar && rawAvatar.startsWith("preset:");
  const presetClass = isPreset ? `ws-avatar--${rawAvatar.slice(7)}` : "";
  const isImage = rawAvatar && !charAsset && !isPreset && !imgFailed;

  return (
    <span className={`ws-avatar ws-avatar--${size} ${presetClass}`}>
      {charAsset ? (
        <img
          src={charAsset}
          alt={`${user?.name || "User"} avatar`}
          className="ws-avatar__img"
        />
      ) : isImage ? (
        <img
          src={buildAuthImgUrl(rawAvatar)}
          alt={`${user?.name || "User"} avatar`}
          className="ws-avatar__img"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span>{initials}</span>
      )}
    </span>
  );
}
