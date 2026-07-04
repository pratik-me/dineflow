import { buttonVariants } from "@/components/ui/button";
import {
  Empty as EmptyTag,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import Link from "next/link";

const Empty = ({
  title,
  description,
  to,
}: {
  title: string;
  description: string;
  to?: string;
}) => {
  return (
    <EmptyTag className="justify-center min-h-150">
      <EmptyHeader>
        <EmptyMedia variant="default">EMPTY</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row justify-center gap-2">
        {to && (
          <Link href={to} className={buttonVariants({ variant: "default" })}>
            Create {title}
          </Link>
        )}
      </EmptyContent>
    </EmptyTag>
  );
};

export default Empty;