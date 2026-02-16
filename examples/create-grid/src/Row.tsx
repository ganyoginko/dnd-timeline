import type { RowDefinition, Span } from "dnd-timeline";
import { useRow, useTimelineContext } from "dnd-timeline";
import type { CSSProperties } from "react";
import type React from "react";
import { type PointerEvent, useCallback, useMemo, useState } from "react";
import CreateItem from "./CreateItem";

interface RowProps extends RowDefinition {
	children: React.ReactNode;
	sidebar: React.ReactNode;
	onCreateItem: (span: Span, rowId: string) => void;
}

function Row(props: RowProps) {
	const {
		setNodeRef,
		setSidebarRef,
		rowWrapperStyle,
		rowStyle,
		rowSidebarStyle,
	} = useRow({ id: props.id });
	const { direction, rangeGridSize, valueToPixels } = useTimelineContext();

	const [dragStartX, setDragStartX] = useState<number | null>(null);

	const gridStyle = useMemo<CSSProperties>(() => {
		if (!rangeGridSize) return {};

		const gridWidth = valueToPixels(rangeGridSize);
		if (!Number.isFinite(gridWidth) || gridWidth <= 0) return {};

		const color = "rgba(255, 255, 255, 0.12)";
		const directionTo = direction === "rtl" ? "left" : "right";
		const lineStart = Math.max(0, gridWidth - 1);

		return {
			backgroundImage: `repeating-linear-gradient(to ${directionTo}, transparent, transparent ${lineStart}px, ${color} ${lineStart}px, ${color} ${gridWidth}px)`,
		};
	}, [rangeGridSize, valueToPixels, direction]);

	const handleOnPointerDown = (event: PointerEvent) => {
		setDragStartX(event.clientX);
	};

	const handleOnCreateEnd = useCallback(
		(span: Span) => {
			props.onCreateItem(span, props.id);
			setDragStartX(null);
		},
		[props.onCreateItem, props.id],
	);

	const handleOnCreateCancel = useCallback(() => {
		setDragStartX(null);
	}, []);

	return (
		<div style={{ ...rowWrapperStyle, minHeight: 50 }}>
			<div ref={setSidebarRef} style={rowSidebarStyle}>
				{props.sidebar}
			</div>
			<div
				ref={setNodeRef}
				style={{ ...rowStyle, ...gridStyle, border: "1px solid grey" }}
				onPointerDown={handleOnPointerDown}
			>
				{props.children}
				{dragStartX !== null && (
					<CreateItem
						startX={dragStartX}
						onCreateEnd={handleOnCreateEnd}
						onCreateCancel={handleOnCreateCancel}
					/>
				)}
			</div>
		</div>
	);
}

export default Row;
