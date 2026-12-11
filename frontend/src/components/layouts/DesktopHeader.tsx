import { Link, useNavigate } from "react-router-dom";
import { LogIn, UserPlus } from "lucide-react";
import { Button } from "../ui/button";
import Logo from "@/assets/Images/Gemini_Generated_Image_elp71melp71melp7.png";
import LanguageTrans from "../common/LanguageTrans";
import { useTranslation } from "react-i18next";
import ThemeToggle from "../common/ThemeSwitcher";

const DesktopHeader = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="flex justify-between flex-wrap py-2">
      <div>
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle/>
        <LanguageTrans />

        <Button
          variant="outline"
          onClick={() => navigate("/login")}
          className={`
            gap-2 border-2 border-primary/30 text-primary
            hover:border-primary hover:bg-primary/5 hover:text-primary
            dark:border-foreground/30 dark:text-foreground
            dark:hover:border-foreground dark:hover:bg-foreground/10
            transition-all duration-300
          `}
        >
          <LogIn className="size-4" />
          {t("btns.login")}
        </Button>

        <Button
          onClick={() => navigate("/register")}
          className={`
    gap-2 border-2 border-secondary bg-secondary text-secondary-foreground font-medium
    hover:border-secondary-hover hover:bg-secondary-hover
    transition-all duration-300
  `}
        >
          <UserPlus className="size-4" />
          {t("btns.signup")}
        </Button>
      </div>
    </div>
  );
};

export default DesktopHeader;
