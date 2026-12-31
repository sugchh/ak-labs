import { MediaBlock } from "@/blocks/MediaBlock/Component"
import {
  DefaultNodeTypes,
  SerializedAutoLinkNode,
  SerializedBlockNode,
  SerializedLinkNode,
} from "@payloadcms/richtext-lexical"
import { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical"
import {
  JSXConverterArgs,
  JSXConvertersFunction,
  RichText as RichTextWithoutBlocks,
} from "@payloadcms/richtext-lexical/react"

import { CodeBlock, CodeBlockProps } from "@/blocks/Code/Component"

import type {
  BannerBlock as BannerBlockProps,
  CallToActionBlock as CTABlockProps,
  MediaBlock as MediaBlockProps,
} from "@/payload-types"
import { BannerBlock } from "@/blocks/Banner/Component"
import { CallToActionBlock } from "@/blocks/CallToAction/Component"
import { addressOfTextLink } from "@/lib/link-address"
import { cn } from "@/utilities/cn"

type NodeTypes =
  | DefaultNodeTypes
  | SerializedBlockNode<CTABlockProps | MediaBlockProps | BannerBlockProps | CodeBlockProps>

/** A link, or its words alone when it leads nowhere that a page may lead to. */
function TextLink({
  node: { fields, children },
  nodesToJSX,
}: JSXConverterArgs<SerializedLinkNode | SerializedAutoLinkNode>) {
  const words = nodesToJSX({ nodes: children })
  const address = addressOfTextLink(fields)
  if (!address) return words
  const newTab = fields.newTab && { rel: "noopener noreferrer", target: "_blank" }
  return (
    <a href={address} {...newTab}>
      {words}
    </a>
  )
}

const jsxConverters: JSXConvertersFunction<NodeTypes> = ({ defaultConverters }) => ({
  ...defaultConverters,
  link: TextLink,
  autolink: TextLink,
  blocks: {
    banner: ({ node }) => <BannerBlock className="col-start-2 mb-4" {...node.fields} />,
    mediaBlock: ({ node }) => (
      <MediaBlock
        className="col-start-1 col-span-3"
        imgClassName="m-0"
        {...node.fields}
        captionClassName="mx-auto max-w-3xl"
        enableGutter={false}
        disableInnerContainer={true}
      />
    ),
    code: ({ node }) => <CodeBlock className="col-start-2" {...node.fields} />,
    cta: ({ node }) => <CallToActionBlock {...node.fields} />,
  },
})

type Props = {
  data: SerializedEditorState
  enableGutter?: boolean
  enableProse?: boolean
} & React.HTMLAttributes<HTMLDivElement>

export const RichText: React.FC<Props> = (props) => {
  const { className, enableProse = true, enableGutter = true, ...rest } = props
  return (
    <RichTextWithoutBlocks
      converters={jsxConverters}
      className={cn(
        {
          "container ": enableGutter,
          "max-w-none": !enableGutter,
          "mx-auto prose md:prose-md dark:prose-invert ": enableProse,
        },
        className
      )}
      {...rest}
    />
  )
}
