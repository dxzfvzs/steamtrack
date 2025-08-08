import UserIdInput from "@/components/id-input/user-id-input";
import GameIdInput from "@/components/id-input/game-id-input";

export default function Page() {
  return (
    <>
      <div className="id-input-section">
        <UserIdInput/>
        <GameIdInput/>
      </div>
    </>
  );
}
