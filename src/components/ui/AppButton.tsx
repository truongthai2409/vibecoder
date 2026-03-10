import { Button, ButtonProps } from "@mui/material";

export const AppButton = (props: ButtonProps) => {
  return (
    <Button
      variant="contained"
      disableElevation
      sx={{ textTransform: "none", borderRadius: 2 }}
      {...props}
    />
  );
};