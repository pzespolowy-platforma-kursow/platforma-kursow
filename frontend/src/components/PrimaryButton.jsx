const PrimaryButton = (props) => {
  const className = "bg-open-know-primary text-white dark:open-know-primary rounded-md px-3 py-2 text-sm font-medium";
  if (props.onClick) {
    return (
      <button type="button" onClick={props.onClick} className={className}>
        {props.children}
      </button>
    )
  }
  return (
    <a href={props.href} aria-current={props.ariaCurrent} className={className}>
      {props.children}
    </a>
  )
}

export default PrimaryButton