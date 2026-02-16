import { type Span, useTimelineContext } from "dnd-timeline";
import { useEffect, useRef } from "react";

interface ItemProps {
	startX: number;
	onCreateEnd: (span: Span) => void;
	onCreateCancel: () => void;
}

function CreateItem(props: ItemProps) {
	const ref = useRef<HTMLDivElement | null>(null);
	const createdSpanRef = useRef<Span | null>(null);
	const hasMovedRef = useRef(false);

	const { direction, getValueFromScreenX, range, valueToPixels } =
		useTimelineContext();

	const sideStart = direction === "rtl" ? "right" : "left";
	const startValue = getValueFromScreenX(props.startX);
	const sideDeltaAtStart = valueToPixels(startValue - range.start);

	useEffect(() => {
		if (!ref.current) return;

		const applySpan = (rawEndValue: number) => {
			if (!ref.current) return;

			const spanStart = Math.min(startValue, rawEndValue);
			const spanEnd = Math.max(startValue, rawEndValue);
			const sideDelta = valueToPixels(spanStart - range.start);
			const width = Math.max(0, valueToPixels(spanEnd - spanStart));

			ref.current.style[sideStart] = `${sideDelta}px`;
			ref.current.style.width = `${width}px`;

			createdSpanRef.current = { start: spanStart, end: spanEnd };
		};

		const pointerMoveHandler = (event: PointerEvent) => {
			hasMovedRef.current = true;
			applySpan(getValueFromScreenX(event.clientX));
		};

		const pointerUpHandler = () => {
			if (!hasMovedRef.current || !createdSpanRef.current) {
				props.onCreateCancel();
				return;
			}
			props.onCreateEnd(createdSpanRef.current);
		};

		window.addEventListener("pointermove", pointerMoveHandler);
		window.addEventListener("pointerup", pointerUpHandler);

		return () => {
			window.removeEventListener("pointermove", pointerMoveHandler);
			window.removeEventListener("pointerup", pointerUpHandler);
		};
	}, [
		props.onCreateCancel,
		props.onCreateEnd,
		startValue,
		getValueFromScreenX,
		valueToPixels,
		range.start,
		sideStart,
	]);

	return (
		<div
			ref={ref}
			style={{
				border: "1px solid white",
				height: "100%",
				overflow: "hidden",
				position: "absolute",
				width: 0,
				[sideStart]: sideDeltaAtStart,
			}}
		>
			Creating...
		</div>
	);
}

export default CreateItem;
