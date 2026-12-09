export function createNavigation(onNavigate) {
  return {
    navigate(view) {
      onNavigate(view);
    }
  };
}
